export default function SuccessButton({ className = '', disabled, children,loading, ...props }) {
  return (
    <button
      {...props}
      className={
        `inline-flex items-center justify-center w-[95px] px-4 py-2 bg-green-700 text-[#fff] hover:bg-green-800 rounded-md font-semibold text-xs text-white uppercase tracking-widest  focus:bg-green-800 active:bg-green-800 focus:outline-none  transition ease-in-out duration-150 ${disabled && 'opacity-25'
        } ` + className
      }
      disabled={disabled}
    >
      {loading === true ? <span className="loader absolute h-4 w-4 border-2 border-t-transparent border-white rounded-full animate-spin"></span> : children}
      {/* {children} */}
    </button>
  );
}
