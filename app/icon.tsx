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
                    background: 'linear-gradient(135deg, #0d1b2a 0%, #1b263b 100%)',
                    borderRadius: 16,
                    border: '3px solid #778da9',
                    position: 'relative',
                    color: '#e0e1dd',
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
                        background: '#e0e1dd',
                        boxShadow: '0 0 10px rgba(224, 225, 221, 0.7)',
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
                        background: 'rgba(119, 141, 169, 0.22)',
                        boxShadow: 'inset 0 0 0 1px rgba(224, 225, 221, 0.35)',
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
