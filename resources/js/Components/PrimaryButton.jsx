export default function PrimaryButton({ className = '', disabled, children, ...props }) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center px-4 py-2 bg-blue-500 text-[#fff] hover:bg-[#0e4a81] rounded-md font-semibold text-xs text-white uppercase tracking-widest  focus:bg-[#0e4a81] active:bg-[#0e4a81] focus:outline-none  transition ease-in-out duration-150 ${
                    disabled && 'opacity-25'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
