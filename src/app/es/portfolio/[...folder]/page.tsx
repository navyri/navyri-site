import PortfolioFolderView from "@/views/PortfolioFolderView";
import { getAllDirectoryPaths } from "@/data/portfolio";
import { getDictionary } from "@/i18n/dictionaries";

type SpanishPortfolioDirectoryPageProps = {
    params: Promise<{
        folder: string[];
    }>;
};

export function generateStaticParams() {
    return getAllDirectoryPaths().map((path) => ({
        folder: path,
    }));
}

export default async function SpanishPortfolioDirectoryPage({
    params,
}: SpanishPortfolioDirectoryPageProps) {
    const { folder } = await params;

    return (
        <PortfolioFolderView
            folder={folder}
            t={getDictionary("es")}
            locale="es"
        />
    );
}
