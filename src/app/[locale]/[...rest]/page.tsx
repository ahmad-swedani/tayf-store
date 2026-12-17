import { notFound } from 'next/navigation';

// Any path under a locale that matches no page renders the locale's 404.
export default function CatchAll() {
    notFound();
}
