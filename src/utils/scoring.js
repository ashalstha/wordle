export function calculatePoints(attempts) {
    if (attempts < 1 || attempts > 6) return 0;
    return 7 - attempts;
}