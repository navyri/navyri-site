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

type PortfolioDirectoryPageProps = {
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
}: PortfolioDirectoryPageProps): Promise<Metadata> {
    const { folder } = await params;
    const directory = getDirectoryByPath(folder);

    if (!directory) {
        return { title: "Portfolio — Navyri" };
    }

    return {
        title: `${getDirectoryTitle("en", directory)} — Navyri`,
        description: getDirectoryDescription("en", directory),
    };
}

export default async function PortfolioDirectoryPage({
    params,
}: PortfolioDirectoryPageProps) {
    const { folder } = await params;

    return (
        <PortfolioFolderView
            folder={folder}
            t={getDictionary("en")}
            locale="en"
        />
    );
}
