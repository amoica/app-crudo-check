export function RandomUUID(): string {

    // RN/EXPO ya suele traer crypto.randomUUID nativo

    if(typeof crypto !== 'undefined' && 'randomUUID' in crypto){
        return crypto.randomUUID();
    }

    return 'obs-' + Math.random().toString(36).slice(2,10)
}