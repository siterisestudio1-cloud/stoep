"use client";

import Link from "next/link";
import { Amplify } from "aws-amplify";
import { Authenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";

Amplify.configure(
  {
    Auth: {
      Cognito: {
        userPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID!,
        userPoolClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID!,
        identityPoolId: process.env.NEXT_PUBLIC_IDENTITY_POOL_ID!,
        loginWith: { email: true },
        signUpVerificationMethod: "code",
      },
    },
    Storage: {
      S3: {
        bucket: process.env.NEXT_PUBLIC_S3_BUCKET!,
        region: process.env.NEXT_PUBLIC_AWS_REGION!,
      },
    },
  },
  { ssr: true }
);

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Authenticator>
      {({ signOut }) => (
        <div className="min-h-screen">
          <header className="flex items-center gap-4 border-b border-[#EADFCB] bg-white px-6 py-4">
            <Link href="/" className="font-serif text-2xl font-bold text-[#B84A22]">
              Stoep
            </Link>
            <Link
              href="/places/new"
              className="ml-auto rounded-lg bg-[#B84A22] px-4 py-2 font-semibold text-white"
            >
              Add a place
            </Link>
            <button onClick={signOut} className="text-sm underline">
              Sign out
            </button>
          </header>
          <main className="mx-auto max-w-5xl p-6">{children}</main>
        </div>
      )}
    </Authenticator>
  );
}