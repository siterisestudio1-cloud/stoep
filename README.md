# Stoep

Stoep is a small web app for saving your favourite places in Pretoria (cafes, parks,
restaurants, markets) with photos, hours and notes. Every user signs up and only ever
sees their own places.

Built as an interview development project.

**Live app:** https://stoep-iota.vercel.app

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS |
| Authentication | AWS Cognito user pool, Amplify UI Authenticator |
| API | Hasura Cloud v2 (GraphQL) |
| Database | Neon (PostgreSQL) |
| Image storage | Amazon S3 (private bucket) with a Cognito identity pool |
| Hosting | Vercel |

## Architecture

```
Browser (Next.js on Vercel)
  |-- sign in / register -------> Cognito user pool  --> returns a signed ID token (JWT)
  |-- GraphQL + Bearer ID token -> Hasura Cloud v2
  |                                 |-- verifies the JWT with Cognito's public keys
  |                                 |-- applies role "user" permissions (own rows only)
  |                                 '-- queries Neon PostgreSQL (table: places)
  '-- photo upload/download ----> S3 using temporary credentials from the Cognito identity pool
```

## Features

- Register with email verification, sign in and sign out
- List places with category filter
- Add, edit and delete a place
- Detail page with hours, website, address and an "Open in Maps" link
- Photo upload, replace and delete (stored in S3)
- Users can only read and change their own data

## Authentication and JWT claims

Hasura runs in JWT mode. The `HASURA_GRAPHQL_JWT_SECRET` environment variable is set to:

```json
{
  "jwk_url": "https://cognito-idp.eu-north-1.amazonaws.com/<USER_POOL_ID>/.well-known/jwks.json",
  "issuer": "https://cognito-idp.eu-north-1.amazonaws.com/<USER_POOL_ID>",
  "audience": "<APP_CLIENT_ID>",
  "claims_map": {
    "x-hasura-allowed-roles": ["user"],
    "x-hasura-default-role": "user",
    "x-hasura-user-id": { "path": "$.sub" }
  }
}
```

| Hasura claim | Source |
|---|---|
| `x-hasura-allowed-roles` | fixed: `["user"]` |
| `x-hasura-default-role` | fixed: `user` |
| `x-hasura-user-id` | the Cognito `sub` claim of the ID token |

Cognito tokens do not carry Hasura claims, so `claims_map` builds them from standard
claims. This avoids needing a Lambda trigger. The frontend sends the **ID token**
(not the access token) because Hasura validates its `aud` against the app client ID.

## Hasura permissions (table `places`, role `user`)

| Operation | Row check | Columns | Preset |
|---|---|---|---|
| select | `user_id = X-Hasura-User-Id` | all | none |
| insert | `user_id = X-Hasura-User-Id` | all except `id`, `user_id`, `created_at` | `user_id = X-Hasura-User-Id` |
| update | `user_id = X-Hasura-User-Id` (before and after) | all except `id`, `user_id`, `created_at` | none |
| delete | `user_id = X-Hasura-User-Id` | n/a | none |

The insert preset means the owner is set by the server from the token, so a client can
never create a place under someone else's ID. The admin secret is never used by the app.

## Database

- Schema: [`db/schema.sql`](db/schema.sql)
- Hasura metadata (tracked table, permissions): [`hasura/metadata.json`](hasura/metadata.json).
  Import it from the console under Settings, Metadata Actions, Import Metadata.
  The database is connected to Hasura through an environment variable
  (`NEON_DATABASE_URL`), so no credentials are stored in the metadata.

## Image storage

- Private S3 bucket, all public access blocked, with CORS limited to the app's origins.
- A Cognito identity pool gives signed-in users short-lived AWS credentials.
- The authenticated role may only access `private/<identity id>/*`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": "arn:aws:s3:::<BUCKET>/private/${cognito-identity.amazonaws.com:sub}/*"
    }
  ]
}
```

- The database stores only the object path in `places.image_url`. The app converts it
  to a one-hour signed link when displaying the image.
- Uploads are limited to JPG, PNG and WebP under 5 MB (checked in the browser).

## Environment variables

Names only. See `.env.example`.

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_COGNITO_USER_POOL_ID` | app | Cognito user pool ID |
| `NEXT_PUBLIC_COGNITO_CLIENT_ID` | app | Cognito app client ID |
| `NEXT_PUBLIC_IDENTITY_POOL_ID` | app | Cognito identity pool ID |
| `NEXT_PUBLIC_S3_BUCKET` | app | Image bucket name |
| `NEXT_PUBLIC_AWS_REGION` | app | AWS region of Cognito and S3 |
| `NEXT_PUBLIC_HASURA_GRAPHQL_URL` | app | Hasura GraphQL endpoint |
| `NEON_DATABASE_URL` | Hasura | Postgres connection string (secret) |
| `HASURA_GRAPHQL_JWT_SECRET` | Hasura | JWT config above |
| `HASURA_GRAPHQL_ADMIN_SECRET` | Hasura | Admin access (secret, never used by the app) |

The `NEXT_PUBLIC_` values are identifiers, not secrets. They are visible in the browser.

## Run locally

1. Create the AWS and Hasura resources described above, then run `db/schema.sql` in Postgres.
2. Import `hasura/metadata.json` into Hasura.
3. Copy `.env.example` to `.env.local` and fill in the values.
4. `npm install`
5. `npm run dev` and open http://localhost:3000

## Decisions and trade-offs

- **Hasura v2 instead of DDN:** agreed with the reviewer, since DDN project creation
  required access approval.
- **`claims_map` instead of a Lambda trigger** to add Hasura claims to Cognito tokens.
- **Identity pool and per-user IAM policy** for uploads, so there are no long-lived keys
  in the app or in Vercel.
- **Signed links for images** keep the bucket private and match the "own data only" rule.
- Limitations: no pagination, categories are hard-coded, no automated tests, and the
  optional welcome-email Lambda is not implemented.

## Images

The app contains no bundled images. All photos are uploaded by users and stored in a private S3 bucket.
