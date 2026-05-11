export function meta() {
  return [{ title: "AI Chatbot" }];
}

export default function Index() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight">
          ChatGPT-style web app
        </h1>
        <p className="mt-2 text-neutral-600 dark:text-neutral-400">
          Scaffold ready. Chat coming soon.
        </p>
      </div>
    </main>
  );
}
