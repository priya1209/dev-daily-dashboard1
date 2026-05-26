import { ImageResponse } from 'next/og';

export const size = {
    width: 64,
    height: 64,
};

export const contentType = 'image/png';

export default function Icon() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'linear-gradient(135deg, #030713 0%, #11162a 100%)',
                    borderRadius: 16,
                    border: '3px solid #5149E5',
                    position: 'relative',
                    color: 'white',
                    fontFamily:
                        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, monospace',
                }}
            >
                <div
                    style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        width: 10,
                        height: 10,
                        borderRadius: 9999,
                        background: '#22C55E',
                        boxShadow: '0 0 10px rgba(34, 197, 94, 0.7)',
                    }}
                />
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 42,
                        height: 42,
                        borderRadius: 12,
                        background: 'rgba(81, 73, 229, 0.18)',
                        boxShadow: 'inset 0 0 0 1px rgba(139, 92, 246, 0.35)',
                        fontSize: 22,
                        fontWeight: 700,
                        letterSpacing: '-0.08em',
                    }}
                >
                    {'>_'}
                </div>
            </div>
        ),
        size,
    );
}
