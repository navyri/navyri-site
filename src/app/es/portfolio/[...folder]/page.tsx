import type { Metadata } from "next";
import PortfolioFolderView from "@/views/PortfolioFolderView";
import {
    getAllDirectoryPaths,
    getDirectoryByPath,
} from "@/data/portfolio";
import { getDictionary } from "@/i18n/dictionaries";
import {
    getDirectoryDescription,
    getDirectoryTitle,
} from "@/i18n/portfolioText";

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

export async function generateMetadata({
    params,
}: SpanishPortfolioDirectoryPageProps): Promise<Metadata> {
    const { folder } = await params;
    const directory = getDirectoryByPath(folder);

    if (!directory) {
        return { title: "Portafolio — Navyri" };
    }

    return {
        title: `${getDirectoryTitle("es", directory)} — Navyri`,
        description: getDirectoryDescription("es", directory),
    };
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
