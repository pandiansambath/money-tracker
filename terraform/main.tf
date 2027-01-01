terraform {
  required_version = ">= 1.5"
  required_providers {
    aws     = { source = "hashicorp/aws", version = ">= 6.28" }
    archive = { source = "hashicorp/archive", version = ">= 2.4" }
  }
}
variable "region" { default = "ap-south-1" }
variable "name" { default = "money-tracker" }
variable "app_key" {
  type      = string
  sensitive = true
  validation {
    condition     = length(var.app_key) >= 12
    error_message = "Use a passcode of 12 or more characters."
  }
}
provider "aws" { region = var.region }

resource "aws_dynamodb_table" "t" {
  name           = var.name
  billing_mode   = "PROVISIONED"
  read_capacity  = 2
  write_capacity = 2
  hash_key       = "id"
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
  policy = jsonencode({ Version = "2012-10-17", Statement = [{ Effect = "Allow", Action = ["dynamodb:GetItem", "dynamodb:PutItem"], Resource = aws_dynamodb_table.t.arn }] })
}
data "archive_file" "zip" {
  type        = "zip"
  source_dir  = "${path.module}/../lambda"
  output_path = "${path.module}/lambda.zip"
}
resource "aws_lambda_function" "f" {
  function_name    = var.name
  role             = aws_iam_role.r.arn
  runtime          = "nodejs22.x"
  handler          = "index.handler"
  filename         = data.archive_file.zip.output_path
  source_code_hash = data.archive_file.zip.output_base64sha256
  memory_size      = 256
  timeout          = 10
  environment {
    variables = { TABLE = aws_dynamodb_table.t.name, APP_KEY = var.app_key }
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
output "app_url" { value = aws_lambda_function_url.u.function_url }
