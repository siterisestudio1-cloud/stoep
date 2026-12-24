"use client";

import { Amplify } from "aws-amplify";
import { Authenticator } from "@aws-amplify/ui-react";
import "@aws-amplify/ui-react/styles.css";
import PlacesDemo from "@/components/PlacesDemo";

Amplify.configure(
  {
    Auth: {
      Cognito: {
        userPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID!,
        userPoolClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID!,
        loginWith: { email: true },
        signUpVerificationMethod: "code",
      },
    },
  },
  { ssr: true }
);

export default function AuthDemo() {
  return (
    <Authenticator>
      {({ signOut, user }) => (
        <main className="p-10">
          <h1 className="text-3xl font-bold">You are signed in</h1>
          <p className="mt-2">User ID: {user?.userId}</p>
          <button onClick={signOut} className="mt-4 underline">
            Sign out
          </button>
          <PlacesDemo />
        </main>
      )}
    </Authenticator>
  );
}