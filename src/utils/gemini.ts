/**
 * Mengirim pesan ke Gemini melalui endpoint server-side /api/gemini.
 */
export const sendMessageToGemini = async (
    message: string,
    history: any[],
    systemInstruction: string,
    onStreamCallback: (text: string) => void
): Promise<void> => {
    const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history, systemInstruction }),
    });

    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.error || 'Gagal menghubungi server AI.');
    }

    if (data.text) {
        onStreamCallback(data.text);
    }
};
