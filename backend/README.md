# PdfSign Backend

Spring Boot backend for the PdfSign document signature application.

## Features

- JWT registration and login
- PDF upload and document listing
- Signature placeholder storage with page coordinates
- Signed PDF generation with Apache PDFBox
- Public signing links with token expiry
- Audit trail endpoints
- PostgreSQL persistence
- `.env` plus `application.properties` configuration

## Run

1. Copy `.env.example` to `.env`
2. Create a PostgreSQL database named `pdfsign`
3. Start the app:

```bash
mvn spring-boot:run
```

Recommended request order:

1. `Register` or `Login`
2. `Upload PDF`
3. `Create Signature Placeholder`
4. `List Signatures For Document`
5. `Finalize Signature` or `Share Public Signing Link`
6. `Get Audit History`

## Mailtrap

The backend already supports SMTP email sending through `JavaMailSender`. To use Mailtrap:

1. Open your Mailtrap account and copy the SMTP credentials
2. Use [backend/.env.mailtrap.example](E:\PdfSign\backend.env.mailtrap.example) as the template for your local `.env`
3. Replace `MAIL_PASSWORD` with your Mailtrap SMTP password
4. Restart the Spring Boot server

Then test the email flow with:

1. `Register` or `Login`
2. `Upload PDF`
3. `Create Signature Placeholder`
4. `Share Public Signing Link`

That request triggers the backend mail sender and delivers the signing email to the recipient inbox inside Mailtrap.
