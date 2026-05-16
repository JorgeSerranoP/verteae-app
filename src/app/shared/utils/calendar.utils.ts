/** Returns a new Date set to the Monday of the week containing `date`. */
export function getMondayOf(date: Date): Date {
    const dayOfWeek = date.getDay(); // 0=Sun
    const offsetToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(date);
    monday.setDate(date.getDate() + offsetToMonday);
    return monday;
}

/** Returns the number of days in the month of `date`. */
export function getDaysInMonth(date: Date): number {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}
