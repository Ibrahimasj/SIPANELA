import heic2any from 'heic2any';

export function isHeicFile(file) {
    if (!file) return false;
    const ext = file.name.split('.').pop()?.toLowerCase();
    return (
        file.type === 'image/heic' ||
        file.type === 'image/heif' ||
        ext === 'heic' ||
        ext === 'heif'
    );
}

export async function normalizeImageFile(file) {
    if (!isHeicFile(file)) return file;

    const convertedBlob = await heic2any({
        blob: file,
        toType: 'image/jpeg',
        quality: 0.88,
    });

    const blob = Array.isArray(convertedBlob) ? convertedBlob[0] : convertedBlob;
    const jpgName = file.name.replace(/\.(heic|heif)$/i, '.jpg');

    return new File([blob], jpgName, {
        type: 'image/jpeg',
        lastModified: Date.now(),
    });
}
