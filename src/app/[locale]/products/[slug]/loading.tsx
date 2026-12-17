/**
 * What a shopper sees the moment they open another perfume, while its page
 * is fetched: the page's own shape, breathing, at the top of the screen.
 */
export default function Loading() {
    return (
        <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8" aria-busy="true">
            <div className="skeleton mb-6 h-3 w-56" />
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
                <div className="skeleton pedestal aspect-square w-full rounded-2xl" />
                <div className="flex flex-col gap-4">
                    <div className="skeleton h-4 w-24" />
                    <div className="skeleton h-10 w-3/4" />
                    <div className="skeleton h-4 w-2/3" />
                    <div className="skeleton mt-2 h-20 w-full rounded-2xl" />
                    <div className="skeleton mt-2 h-8 w-32" />
                    <div className="skeleton h-12 w-full rounded-full" />
                    <div className="skeleton h-12 w-full rounded-full" />
                </div>
            </div>
        </main>
    );
}
