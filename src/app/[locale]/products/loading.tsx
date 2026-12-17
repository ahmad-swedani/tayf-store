/** The catalogue's shape while it loads: a title, the filters, a grid of cards. */
export default function Loading() {
    return (
        <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8" aria-busy="true">
            <div className="skeleton mb-3 h-10 w-72" />
            <div className="skeleton mb-10 h-4 w-96 max-w-full" />
            <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-10">
                <div className="skeleton hidden h-96 lg:block" />
                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 8 }, (_, i) => (
                        <div key={i} className="overflow-hidden rounded-2xl border border-[var(--c-border)] bg-[var(--c-surface)]">
                            <div className="skeleton pedestal aspect-square rounded-none" />
                            <div className="flex flex-col gap-2 p-3">
                                <div className="skeleton h-2.5 w-16" />
                                <div className="skeleton h-4 w-3/4" />
                                <div className="skeleton mt-2 h-5 w-20" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    );
}
