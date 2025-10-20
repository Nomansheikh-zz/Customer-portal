export const formatTime = (datetimeString) => {
    // Check if the input datetimeString contains a time in the format "HH:mm:ss"
    if (datetimeString.match(/^\d{2}:\d{2}:\d{2}$/)) {
        // Split the time string and extract hours and minutes
        const [hours, minutes] = datetimeString.split(':');

        // Convert hours to 12-hour format and determine AM/PM
        const ampm = parseInt(hours) >= 12 ? 'PM' : 'AM';
        const formattedHours = parseInt(hours) % 12 || 12; // Convert 0 to 12 for midnight

        // Return the formatted time string without seconds
        return `${formattedHours}:${minutes} ${ampm}`;
    }

    // Parse the datetime string into a Date object
    const date = new Date(datetimeString);

    // Check if the date is valid
    if (isNaN(date.getTime())) {
        return "Invalid Time"; // Handle invalid time strings
    }

    // Extract hours, minutes, and AM/PM indicator
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12; // Convert 0 to 12 for midnight

    // Return the formatted time string with AM/PM
    return `${hours}:${minutes} ${ampm}`;
};
