"use client";

import React from "react";
import { AppProvider, useApp } from "@/components/AppProvider";
import { AppShell } from "@/components/AppShell";
import { AuthScreen } from "@/components/AuthScreen";

function StudentNoteRoot() {
  const { hydrated, user } = useApp();

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <div className="w-full max-w-md space-y-3">
          <div className="h-7 w-40 animate-pulse rounded-lg bg-subtle" />
          <div className="h-24 w-full animate-pulse rounded-2xl bg-subtle" />
          <div className="h-24 w-full animate-pulse rounded-2xl bg-subtle" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return <AppShell />;
}

export default function HomePage() {
  return (
    <AppProvider>
      <StudentNoteRoot />
    </AppProvider>
  );
}
