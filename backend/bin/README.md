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

## Postman

Import these files into Postman:

- [postman/PdfSign.postman_collection.json](E:\PdfSign\backend\postman\PdfSign.postman_collection.json)
- [postman/PdfSign.local.postman_environment.json](E:\PdfSign\backend\postman\PdfSign.local.postman_environment.json)

Before running `Upload PDF`, set `pdfFilePath` in the environment or choose a file manually in Postman.

Recommended request order:

1. `Register` or `Login`
2. `Upload PDF`
3. `Create Signature Placeholder`
4. `List Signatures For Document`
5. `Finalize Signature` or `Share Public Signing Link`
6. `Get Audit History`
