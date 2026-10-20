type RichTextProps = {
    text: string;
};

/**
 * Renders dictionary copy that marks emphasis with markdown-style
 * `**bold**` markers, so paragraphs can be stored as plain strings.
 */
export default function RichText({ text }: RichTextProps) {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);

    return (
        <>
            {parts.map((part, index) => {
                if (part.startsWith("**") && part.endsWith("**")) {
                    return <strong key={index}>{part.slice(2, -2)}</strong>;
                }

                return part;
            })}
        </>
    );
}
