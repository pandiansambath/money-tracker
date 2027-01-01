# My Money Tracker
Phone app (PWA) -> Lambda Function URL (web page + API) -> DynamoDB (your data).

## Deploy
1. Install Terraform (1.5+) and AWS CLI v2.
2. AWS console > IAM > Users > create user `deployer`, attach AdministratorAccess, create an access key (CLI). Never use root keys. Delete the key after deploying.
3. `aws configure` : paste the key, region `ap-south-1`.
4. In the `terraform` folder:
       terraform init -upgrade
       terraform apply
   Type your email (lowercase) when asked, then `yes`.
   AWS emails you a verification link: click it, or no codes can be sent.
5. Open the printed `app_url` in Chrome on Android, menu (⋮) > Add to Home screen > Install. Tap Sign up straight away and set your password. Codes are only for Forgot password.

The web app is already built (lambda/public). After changing code (needs Node 20+):
    cd frontend && npm install && npm run build && cd ../terraform && terraform apply

## IMPORTANT: your free account
On the AWS Free plan, the account CLOSES when the plan or credits end, even though Lambda and DynamoDB have always-free limits. You lose access to the app and data.
Before your 90 days end, either upgrade to the Paid plan (one person's use should stay within always-free limits; add a $1 budget alert in AWS Budgets) or export the CSV and run `terraform destroy`.

## Notes
- Data is cached on the phone and synced to DynamoDB, so it works offline after first load.
- Use one phone at a time; if two edit, the cloud copy wins.
- CSV is an export only; it cannot be imported.
- Keep terraform.tfstate private: it contains the token signing secret.
- Anyone with the link can register (30 friends max). Codes may land in spam. Passwords are stored as salted scrypt hashes.
- Problems: CloudWatch > Log groups > /aws/lambda/money-tracker. A 403 on the URL means the two Lambda permissions were not applied.

## Security
CloudFront (AWS Shield Standard) in front; the Lambda URL rejects direct calls. Per-IP limits: 10 sign-in calls and 60 data calls a minute. 10 email codes a day. Size and data checks, security headers, 14-day logs, point-in-time recovery, delete protection, $1 budget alert (alerts only, does not stop spend).
Not included: AWS WAF. No setup is DDoS-proof.
The app address is now the CloudFront URL: reinstall the app from it.
If apply says the log group already exists: terraform import aws_cloudwatch_log_group.l /aws/lambda/money-tracker
Before terraform destroy: set deletion_protection_enabled = false and apply.

## Sharing with friends
Forgot-password emails reach friends only after AWS gives SES production access (SES console > Account dashboard > Request production access).
Until then, to reset a friend: DynamoDB console > money-tracker > delete item user#their@email, and they sign up again at once. Their data item (data#email) stays.
As the AWS owner you can read everyone's data, so tell your friends.
