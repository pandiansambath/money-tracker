# My Money Tracker
Phone app (PWA) -> Lambda Function URL (web page + API) -> DynamoDB (your data).

## Deploy
1. Install Terraform (1.5+) and AWS CLI v2.
2. AWS console > IAM > Users > create user `deployer`, attach AdministratorAccess, create an access key (CLI). Never use root keys. Delete the key after deploying.
3. `aws configure` : paste the key, region `ap-south-1`.
4. In the `terraform` folder:
       terraform init
       terraform apply
   Type a passcode (12+ characters) when asked, then `yes`. Use the same passcode on every later apply.
5. Open the printed `app_url` in Chrome on Android, menu (⋮) > Add to Home screen > Install. Enter the passcode.

The web app is already built (lambda/public). After changing code (needs Node 20+):
    cd frontend && npm install && npm run build && cd ../terraform && terraform apply

## IMPORTANT: your free account
On the AWS Free plan, the account CLOSES when the plan or credits end, even though Lambda and DynamoDB have always-free limits. You lose access to the app and data.
Before your 90 days end, either upgrade to the Paid plan (one person's use should stay within always-free limits; add a $1 budget alert in AWS Budgets) or export the CSV and run `terraform destroy`.

## Notes
- Data is cached on the phone and synced to DynamoDB, so it works offline after first load.
- Use one phone at a time; if two edit, the cloud copy wins.
- CSV is an export only; it cannot be imported.
- Keep terraform.tfstate private: it contains the passcode. To change passcode, apply again with a new one.
- Problems: CloudWatch > Log groups > /aws/lambda/money-tracker. A 403 on the URL means the two Lambda permissions were not applied.
