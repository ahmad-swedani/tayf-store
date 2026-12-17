// Replaced by the home page in Task 5.
export default async function Home({ params }: PageProps<'/[locale]'>) {
    const { locale } = await params;
    return <main className="p-10 font-display text-4xl">{locale === 'ar' ? 'طيف' : 'Tayf'}</main>;
}
