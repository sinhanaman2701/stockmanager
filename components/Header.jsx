import { TrendingUp } from 'lucide-react';

export function Header() {
    return (
        <header className="sticky top-0 z-30 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto px-4 h-16 flex items-center gap-2">
                <div className="bg-primary/10 p-2 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <h1 className="text-xl font-bold tracking-tight text-foreground">MyTradeJournal</h1>
            </div>
        </header>
    );
}
