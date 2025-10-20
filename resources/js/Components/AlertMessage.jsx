export default function AlertMessage({ message, type }) {
    return (
        <div className={`p-4 ${getTypeStyle(type)} rounded-md mb-4`}>
            {message}
        </div>
    );
}

function getTypeStyle(type) {
    switch (type) {
        case 'success':
            return 'bg-green-100 text-green-800';
        case 'error':
            return 'bg-red-100 text-red-800';
        case 'info':
            return 'bg-blue-100 text-blue-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}
