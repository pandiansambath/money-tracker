terraform {
  required_version = ">= 1.5"
  required_providers {
    aws     = { source = "hashicorp/aws", version = ">= 6.28" }
    random  = { source = "hashicorp/random", version = ">= 3.5" }
    archive = { source = "hashicorp/archive", version = ">= 2.4" }
  }
}
variable "region" { default = "ap-south-1" }
variable "name" { default = "money-tracker" }
variable "email" {
  type        = string
  description = "Your email: the owner account and sender of codes"
}
resource "random_password" "s" {
  length  = 48
  special = false
}
resource "aws_sesv2_email_identity" "me" {
  email_identity = var.email
}
resource "aws_iam_role_policy" "mail" {
  role   = aws_iam_role.r.id
  policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Action = "ses:SendEmail", Resource = "*", Condition = { StringEquals = { "ses:FromAddress" = lower(var.email) } } }] })
}
variable "reserved_concurrency" {
  default     = -1
  description = "Set to 5 once your account's Lambda concurrency limit is above 100"
}
provider "aws" { region = var.region }

resource "aws_dynamodb_table" "t" {
  name           = var.name
  billing_mode   = "PROVISIONED"
  read_capacity  = 5
  write_capacity = 5
  hash_key                    = "id"
  deletion_protection_enabled = true
  point_in_time_recovery {
    enabled = true
  }
  ttl {
    attribute_name = "expires"
    enabled        = true
  }
  attribute {
    name = "id"
    type = "S"
  }
}
resource "aws_iam_role" "r" {
  name               = "${var.name}-role"
  assume_role_policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Action = "sts:AssumeRole", Principal = { Service = "lambda.amazonaws.com" } }] })
}
resource "aws_iam_role_policy_attachment" "logs" {
  role       = aws_iam_role.r.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}
resource "aws_iam_role_policy" "db" {
  role   = aws_iam_role.r.id
  policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Action = ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:DeleteItem", "dynamodb:Scan"], Resource = aws_dynamodb_table.t.arn }] })
}
data "archive_file" "zip" {
  type        = "zip"
  source_dir  = "${path.module}/../lambda"
  output_path = "${path.module}/lambda.zip"
}
resource "aws_lambda_function" "f" {
  function_name    = var.name
  role             = aws_iam_role.r.arn
  runtime          = "nodejs24.x"
  handler          = "index.handler"
  filename         = data.archive_file.zip.output_path
  source_code_hash = data.archive_file.zip.output_base64sha256
  memory_size      = 256
  timeout                        = 10
  reserved_concurrent_executions = var.reserved_concurrency
  depends_on                     = [aws_cloudwatch_log_group.l]
  environment {
    variables = { TABLE = aws_dynamodb_table.t.name, SECRET = random_password.s.result, EMAIL = lower(var.email), ORIGIN = random_password.o.result }
  }
}
resource "aws_lambda_function_url" "u" {
  function_name      = aws_lambda_function.f.function_name
  authorization_type = "NONE"
}
resource "aws_lambda_permission" "url" {
  statement_id           = "PublicUrl"
  action                 = "lambda:InvokeFunctionUrl"
  function_name          = aws_lambda_function.f.function_name
  principal              = "*"
  function_url_auth_type = "NONE"
}
resource "aws_lambda_permission" "invoke" {
  statement_id             = "PublicInvokeViaUrl"
  action                   = "lambda:InvokeFunction"
  function_name            = aws_lambda_function.f.function_name
  principal                = "*"
  invoked_via_function_url = true
}
resource "random_password" "o" {
  length  = 32
  special = false
}
resource "aws_cloudwatch_log_group" "l" {
  name              = "/aws/lambda/${var.name}"
  retention_in_days = 14
}
resource "aws_cloudfront_function" "ip" {
  name    = "${var.name}-ip"
  runtime = "cloudfront-js-2.0"
  code    = "function handler(e){e.request.headers['x-viewer-ip']={value:e.viewer.ip};return e.request;}"
}
resource "aws_cloudfront_distribution" "cdn" {
  enabled     = true
  price_class = "PriceClass_200"
  origin {
    origin_id   = "lambda"
    domain_name = split("/", aws_lambda_function_url.u.function_url)[2]
    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
    custom_header {
      name  = "x-origin"
      value = random_password.o.result
    }
  }
  default_cache_behavior {
    target_origin_id         = "lambda"
    viewer_protocol_policy   = "redirect-to-https"
    allowed_methods          = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
    cached_methods           = ["GET", "HEAD"]
    cache_policy_id          = "4135ea2d-6df8-44a3-9df3-4b5a84be39ad"
    origin_request_policy_id = "b689b0a8-53d0-40ab-baf2-68738e2966ac"
    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.ip.arn
    }
  }
  ordered_cache_behavior {
    path_pattern           = "/assets/*"
    target_origin_id       = "lambda"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    cache_policy_id        = "658327ea-f89d-4fab-a63d-7e88639e58f6"
    compress               = true
  }
  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }
  viewer_certificate {
    cloudfront_default_certificate = true
  }
}
resource "aws_budgets_budget" "b" {
  name         = "${var.name}-alert"
  budget_type  = "COST"
  limit_amount = "1"
  limit_unit   = "USD"
  time_unit    = "MONTHLY"
  cost_types {
    include_credit = false
  }
  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 80
    threshold_type             = "PERCENTAGE"
    notification_type          = "ACTUAL"
    subscriber_email_addresses = [var.email]
  }
}
resource "aws_cloudwatch_event_rule" "remind" {
  name                = "${var.name}-remind"
  schedule_expression = "cron(30 15 * * ? *)" # 9:00 PM India time
}
resource "aws_cloudwatch_event_target" "remind" {
  rule = aws_cloudwatch_event_rule.remind.name
  arn  = aws_lambda_function.f.arn
}
resource "aws_lambda_permission" "remind" {
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.f.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.remind.arn
}
output "app_url" { value = "https://${aws_cloudfront_distribution.cdn.domain_name}" }
