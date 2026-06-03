import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import StyleIcon from '@mui/icons-material/Style';
import type { MemberEntry, CardEntry, SuitEntry, BackgroundEntry } from './types';

const BASE = import.meta.env.VITE_ELICHIKA_SERVER_URL ?? '';

// ── Base Thumbnail ────────────────────────────────────────────────────────────

interface ThumbnailProps {
    src?: string;
    name: string;
    selected: boolean;
    onSelect: () => void;
    /** Card rarity value (10 / 20 / 30) — controls which frame overlay is shown */
    rarity?: number | null;
    /** grade >= 0: owned (shows ★N / MAX badge). grade -1 or absent: not owned (no badge). */
    grade?: number | null;
    /** lovel level for members: shows a heart badge with the love level, but only if > 0. */
    loveLevel?: number | null;
    /** When true the thumbnail is greyed out and clicks are ignored */
    disabled?: boolean;
}

const RARITY_FRAMES = new Set([10, 20, 30]);

export function Thumbnail({ src, name, selected, onSelect, rarity, grade, loveLevel, disabled }: ThumbnailProps) {
    const frameUrl = rarity != null && RARITY_FRAMES.has(rarity) ? `/${rarity}.png` : null;
    const isOwned  = grade != null && grade >= 0;

    const cleanName = name.replaceAll('&apos;', "'").replaceAll('&quot;', '"');
    return (
        <Tooltip title={cleanName}>
            <Box
                onClick={disabled ? undefined : onSelect}
                sx={{
                    width: 80,
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    opacity: disabled ? 0.4 : 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 0.5,
                    border: '2px solid',
                    borderColor: selected ? 'primary.main' : 'transparent',
                    borderRadius: 1,
                    p: 0.5,
                    bgcolor: selected ? 'primary.50' : 'transparent',
                    '&:hover': disabled ? {} : { bgcolor: selected ? 'primary.100' : 'action.hover' },
                }}
            >
                {/* Image area — card art, rarity frame, and grade badge layered via position:relative */}
                <Box sx={{ position: 'relative', width: 72, height: 72, borderRadius: 1, flexShrink: 0 }}>
                    {src ? (
                        <Box
                            component="img"
                            src={`${BASE}/${src}`}
                            alt={name}
                            sx={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 1 }}
                            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                        />
                    ) : (
                        <Box sx={{
                            width: 72, height: 72, bgcolor: 'grey.200', borderRadius: 1,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <StyleIcon sx={{ fontSize: 36, color: 'grey.400' }} />
                        </Box>
                    )}

                    {/* Rarity frame */}
                    {frameUrl && (
                        <Box
                            component="img"
                            src={frameUrl}
                            aria-hidden
                            sx={{ position: 'absolute', inset: 0, width: 72, height: 72, pointerEvents: 'none' }}
                        />
                    )}

                    {/* Grade badge — only shown when the card is owned */}
                    {isOwned && (
                        <Box sx={{
                            position: 'absolute',
                            bottom: 3,
                            right: 3,
                            bgcolor: grade! >= 5 ? 'warning.dark' : 'primary.dark',
                            color: 'white',
                            borderRadius: '3px',
                            px: '4px',
                            py: '1px',
                            fontSize: '0.58rem',
                            fontWeight: 'bold',
                            lineHeight: 1.3,
                            pointerEvents: 'none',
                        }}>
                            {grade! >= 5 ? 'MAX' : `★${grade}`}
                        </Box>
                    )}

                    {/* Love level badge for members — only shown when loveLevel > 0 */}
                    {loveLevel != null && loveLevel > 0 && (
                        <Box sx={{
                            position: 'absolute',
                            bottom: 3,
                            right: 3,
                            width: '22px',
                            height: '22px',
                            pointerEvents: 'none',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            <Box sx={{ position: 'absolute', fontSize: '22px', lineHeight: 1 }}>❤️</Box>
                            <Box sx={{
                                position: 'relative',
                                color: 'white',
                                fontSize: '0.65rem',
                                fontWeight: 'bold',
                                lineHeight: 1,
                                mt: '1px',
                            }}>
                                {loveLevel}
                            </Box>
                        </Box>
                    )}
                </Box>

                <Typography noWrap variant="caption" align="center" sx={{ width: '100%', fontSize: '0.65rem' }}>
                    {cleanName}
                </Typography>
            </Box>
        </Tooltip>
    );
}

// ── Typed wrappers ────────────────────────────────────────────────────────────

interface SelectProps<T> {
    item: T;
    selected: boolean;
    onSelect: () => void;
    disabled?: boolean;
}

export function MemberThumbnail({ item, selected, onSelect, disabled }: SelectProps<MemberEntry>) {
    const src = item.member_id ? `webui/image?image_asset_path=${encodeURIComponent(item.image_asset_path)}` : undefined;
    return <Thumbnail
        src={src}
        name={item.member_name}
        selected={selected}
        onSelect={onSelect}
        disabled={disabled}
        loveLevel={item.love_level}
    />;
}

export function CardThumbnail({ item, selected, onSelect, disabled }: SelectProps<CardEntry>) {
    const src = item.card_id ? `webui/image?image_asset_path=${encodeURIComponent(item.image_asset_path)}` : undefined;
    return (
        <Thumbnail
            src={src}
            name={item.card_name}
            selected={selected}
            onSelect={onSelect}
            rarity={item.rarity}
            grade={item.grade}
            disabled={disabled}
        />
    );
}

export function SuitThumbnail({ item, selected, onSelect, disabled }: SelectProps<SuitEntry>) {
    const src = item.suit_id ? `webui/image?image_asset_path=${encodeURIComponent(item.image_asset_path)}` : undefined;
    return <Thumbnail src={src} name={item.suit_name} selected={selected} onSelect={onSelect} disabled={disabled} />;
}

// ── Background thumbnail (square preview) ────────────────────────────────────

interface BackgroundThumbnailProps {
    item: BackgroundEntry;
    selected: boolean;
    onSelect: () => void;
}

export function BackgroundThumbnail({ item, selected, onSelect }: BackgroundThumbnailProps) {
    const src = `webui/image?image_asset_path=${encodeURIComponent(item.image_asset_path)}`;
    return (
        <Thumbnail
            src={src}
            name={item.name}
            selected={selected}
            onSelect={onSelect}
            disabled={item.owned}
        />
    );
}
