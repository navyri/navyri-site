import type { Metadata } from "next";

export const metadata: Metadata = {
    description: "Navyri — VTuber, artista, coleccionista y creadora.",
};

export default function SpanishLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return children;
}
