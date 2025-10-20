import React, { useState } from "react";
import playbutton from "../../assets/play-button.png";
import { IoClose } from "react-icons/io5";

function ImageVideoUploader({ files, setFiles }) {
  const [filePreviews, setFilePreviews] = useState([]);
  const [currentPreview, setCurrentPreview] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleFileUpload = (event) => {
    console.log(event.target.files);
    const selectedFiles = Array.from(event.target.files);
    const newFiles = [...files, ...selectedFiles];
    
    setFiles(newFiles);

    const newPreviews = selectedFiles.map((file) => ({
      type: file.type.startsWith("video") ? "video" : "image",
      url: URL.createObjectURL(file),
    }));

    setFilePreviews((prevPreviews) => [...prevPreviews, ...newPreviews]);
    event.target.value = "";
  };

  const openModal = (preview) => {
    setCurrentPreview(preview);
    setShowModal(true);
  };

  const closeModal = () => {
    setCurrentPreview(null);
    setShowModal(false);
  };

  const removePreview = (index) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    const updatedPreviews = filePreviews.filter((_, i) => i !== index);

    setFiles(updatedFiles);
    setFilePreviews(updatedPreviews);

    // const previewToRemove = filePreviews[index];
    // URL.revokeObjectURL(previewToRemove.url); // Clean up memory
    // setFilePreviews((prevPreviews) => prevPreviews.filter((_, i) => i !== index));
  };

  return (
    <div className="flex">
      {/* Upload Button */}
      <label
        htmlFor="file-upload"
        className="flex flex-col justify-center items-center mr-[10px] md:mr-[20px] w-[100px] flex-[0_0_100px] md:w-[150px] md:flex-[0_0_150px] p-[5px] md:p-[12px] text-center cursor-pointer rounded-md border border-dashed border-gray-900/25"
      >
        <svg
          className="mx-auto h-12 w-12 text-gray-300"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M1.5 6a2.25 2.25 0 0 1 2.25-2.25h16.5A2.25 2.25 0 0 1 22.5 6v12a2.25 2.25 0 0 1-2.25 2.25H3.75A2.25 2.25 0 0 1 1.5 18V6ZM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0 0 21 18v-1.94l-2.69-2.689a1.5 1.5 0 0 0-2.12 0l-.88.879.97.97a.75.75 0 1 1-1.06 1.06l-5.16-5.159a1.5 1.5 0 0 0-2.12 0L3 16.061Zm10.125-7.81a1.125 1.125 0 1 1 2.25 0 1.125 1.125 0 0 1-2.25 0Z"
            clipRule="evenodd"
          />
        </svg>
        <div className="mt-1 text-sm text-gray-600 text-center">
          <span className="block font-[500] leading-[1.2] text-[12px] md:text-[14px]">
            Upload<br></br>
            Image / Video
          </span>
        </div>
        <input
          id="file-upload"
          type="file"
          className="sr-only"
          onChange={handleFileUpload}
          multiple
          accept="image/*,video/*"
        />
      </label>

      {/* Previews */}
      <div className="flex overflow-x-auto  flex-1">
        {filePreviews.map((preview, index) => (
          <div
            key={index}
            className="relative first:ml-0 ml-[10px] md:ml-[20px] mb-[10px] flex justify-center items-center flex-[0_0_90px] h-[100px]  md:flex-[0_0_100px] md:h-[107px] border border-solid border-gray-200 rounded-md p-[6px]"
          >
            {preview.type === "image" ? (
              <img
                className="h-[92px] object-cover cursor-pointer"
                src={preview.url}
                alt={`Preview ${index}`}
                onClick={() => openModal(preview)}
              />
            ) : (
              <img
                src={playbutton}
                alt="Play Video"
                className="h-[70px] cursor-pointer"
                onClick={() => openModal(preview)}
              />
            )}
            <span
              className="absolute top-[3px] right-[4px] text-[#ff0000] bg-[#F3F4F6] w-[26px] h-[26px] flex items-center justify-center cursor-pointer rounded-full"
              onClick={() => removePreview(index)}
            >
             <IoClose className='text-[18px]' />
            </span>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && currentPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="relative bg-white p-[20px] pt-[30px] rounded-md w-[500px]">
            <button
              className="absolute top-2 right-2 text-gray-600"
              onClick={closeModal}
            >
              <IoClose className='text-[24px]' />
            </button>
            {currentPreview.type === "video" ? (
              <video
                controls
                className="w-full h-[400px]"
                src={currentPreview.url}
              />
            ) : (
              <img
                className="w-full h-[400px] object-cover"
                src={currentPreview.url}
                alt="Preview"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ImageVideoUploader;