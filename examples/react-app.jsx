import { SherlangProvider, useLanguage } from 'sherlang/react';

export default function App() {
  return (
    // Shows the two-language chooser by itself when the verdict is not sure enough.
    <SherlangProvider supported={['en', 'uk', 'pl', 'ru']} default="en" ip>
      <Page />
    </SherlangProvider>
  );
}

function Page() {
  const { language, confidence, result } = useLanguage();
  return (
    <main lang={language}>
      <h1>{language}</h1>
      <p>{Math.round(confidence * 100)}% sure · from {result?.origin[0]?.name}</p>
    </main>
  );
}
