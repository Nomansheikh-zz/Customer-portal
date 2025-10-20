import React, { useState } from 'react';
import {useForm} from '@inertiajs/react';
import { FaStar } from 'react-icons/fa';
import InputError from "@/Components/InputError";
import Checkbox from "@/Components/Checkbox";

function JobFeedback({jobFeedbackData, jobFeedbackOptions, onFeedbackUpdate }) {
    const { data, setData, patch, processing, errors, reset } = useForm({
        id: jobFeedbackData?.id || '',
        feedback: jobFeedbackData?.selected_feedback_options || [],
        service_rating: jobFeedbackData?.rating || 0,
        behaviour_rating: jobFeedbackData?.service_rating || 0,
        review: jobFeedbackData?.review || '',
    });

    const [isOther, setIsOther] = useState(jobFeedbackData ? jobFeedbackData.is_other_feedback : false);

    const handleFeedbackSubmit = async (e) => {
        e.preventDefault();
        patch(route('job-feedback.update', { id: data.id }), {
            onSuccess: (page) => {
                // Extract the updated feedback data from the Inertia response
                const updatedFeedback = page.props.jobFeedbackData;

                // Call the parent's update function
                onFeedbackUpdate(updatedFeedback);
            },
        });
    };

    const handleFieldChange = (field, value) => {
        setData((prevData) => ({
            ...prevData,
            [field]: value !== null ? value : '', // Ensure empty string for null
        }));

        // Clear the specific error when the field updates
        if (errors[field]) {
            setError(field, null);
        }
    };

    const handleStarClick = (starValue, key) => {
        if (key === 'service') {
            handleFieldChange('service_rating', starValue);
        } else if (key === 'technician') {
            handleFieldChange('behaviour_rating', starValue);
        }
    };

    const handleCheckboxChange = (event) => {
        const { value, checked } = event.target;

        // value == 1 means "Other" option
        if (value == 1) { // If "Other" is selected
            setIsOther(checked); // Update the isOther state
            handleFieldChange('feedback', checked ? [value] : []); // Clear the rest and set only "Other" if checked, or clear all if unchecked
        }else{
            setIsOther(false); // Update the isOther state
            handleFieldChange('review', null);

            // Remove "Other" if another option is selected
            const updatedFeedback = checked
                ? [...data.feedback.filter((option) => option != '1'), value] // Add selected value, excluding "Other"
                : data.feedback.filter((option) => option != value); // Remove the unchecked value
            handleFieldChange('feedback', updatedFeedback);
        }
    };

    const handleTextareaChange = (e) => {
        handleFieldChange('review', e.target.value);
    };

    return (
        <div className="bg-white rounded-md p-4 mt-4 shadow ring-1 ring-black ring-opacity-5 sm:rounded-lg mb-[10px]">
             {/* <h3 className="text-[20px] font-semibold text-[#4c657a] mb-2">Feedback</h3> */}
            {jobFeedbackData && jobFeedbackData.rating != null ? (
                // Display submitted feedback if available
                <div className="text-[#4c657a]">
                    <div className='md:flex items-center'>
                        <div className='flex items-center'>
                            <span className="text-[14px] md:text-[16px] font-[700]">Service Rating</span>
                            <div className="flex items-center mb-0 text-[16px] md:text-[18px] ml-[10px] mr-[20px]">
                                {[...Array(5)].map((_, index) => (
                                    <FaStar
                                        key={index}
                                        className={index < data.service_rating ? 'text-yellow-500' : 'text-gray-300'}
                                    />
                                ))}
                                <span className="ml-2 text-[14px]">{data.service_rating}</span>
                            </div>
                        </div>
                        <div className='flex items-center mt-[4px] md:mt-0'>
                            <span className="text-[14px] md:text-[16px] font-[700] md:pl-[15px]  md:border-l-[1px] md:border-solid">Technician Rating</span>
                            <div className="flex items-center mb-0 text-[16px] md:text-[18px] ml-[10px]">
                                {[...Array(5)].map((_, index) => (
                                    <FaStar
                                        key={index}
                                        className={index < data.behaviour_rating ? 'text-yellow-500' : 'text-gray-300'}
                                    />
                                ))}
                                <span className="ml-2 text-[14px]">{data.behaviour_rating}</span>
                            </div>
                        </div>
                    </div>
                    <div className=''>
                        <ul className='mt-0 mb-0  max-h-[420px] overflow-y-auto '>
                            {jobFeedbackData.selected_feedback_options && jobFeedbackData.selected_feedback_options.length > 0 && jobFeedbackData.selected_feedback_options.map((item, index) => (
                                <li key={index} className='relative first:mt-[6px] pl-[20px] before:absolute before:w-[5px]  before:border-solid before:border-b-[2px] before:border-r-[2px] before:h-[10px] before:border-[#48a9fe]
                                before:left-[4px] before:top-0  pb-[2px] last:pb-[3px] before:rotate-45 before:top-[2px]'>
                                    <p className='text-[12px] mt-[5px] text-[#4c657a]'>{item.title}</p>
                                </li>

                            ))}
                        </ul>
                        {data.review &&
                            <div>
                                <h3 className="text-[16px] font-semibold text-[#4c657a] mb-2">Feedback</h3>
                                <p className='border rounded-md p-[10px]'>{data.review}</p>
                            </div>
                         }
                </div>
                </div>
                ) : (
                // Display feedback form if not yet submitted
                <form onSubmit={handleFeedbackSubmit} key={jobFeedbackData?.id || 'new'}>
                    <span className='text-[16px] font-[500] mb-1 block'>Service Rating</span>
                    <div className="flex items-center mb-4">
                        {[...Array(5)].map((_, index) => (
                            <FaStar
                                key={index}
                                name='service_rating'
                                onClick={() => handleStarClick(index + 1, 'service')}
                                className={index < data.service_rating ? 'text-yellow-500 cursor-pointer' : 'text-gray-300 cursor-pointer'}
                            />
                        ))}
                        <span className="ml-2 text-[14px] font-[500]">{data.service_rating} Stars</span>
                    </div>
                    <InputError message={errors.service_rating} className="mt-2"/>
                    <span className='text-[16px] font-[500] mb-1 block'>Technician Rating</span>
                    <div className="flex items-center mb-4">
                        {[...Array(5)].map((_, index) => (
                            <FaStar
                                key={index}
                                onClick={() => handleStarClick(index + 1, 'technician')}
                                className={index < data.behaviour_rating ? 'text-yellow-500 cursor-pointer' : 'text-gray-300 cursor-pointer'}
                            />
                        ))}
                        <span className="ml-2 text-[14px] font-[500]">{data.behaviour_rating} Stars</span>
                    </div>
                    <InputError message={errors.behaviour_rating} className="mt-2"/>

                    {(data.service_rating <= 3 && data.service_rating != 0) && (
                        <>
                        {jobFeedbackOptions.map((option) => (
                            <label key={option.id} className="flex items-center mb-2">
                            <Checkbox
                                className="mr-[10px]"
                                name="feedback"
                                value={option.id}
                                checked={data.feedback.includes(option.id.toString())} // Ensure reactivity
                                onChange={handleCheckboxChange}
                            />
                            {option.title}
                            </label>
                        ))}
                        <InputError message={errors.feedback} className="mt-2"/>
                        </>
                    )}

                   {(isOther || data.service_rating > 3 || data.service_rating == 0) && (
                    <>
                    <textarea
                        className="border border-gray-300 rounded-md p-2 w-full mb-4 mt-3"
                        placeholder="Write your feedback..."
                        name="review"
                        value={data.review || ''}
                        onChange={handleTextareaChange}
                    />
                    </>
                    )}

                    <InputError message={errors.review} className="mt-2"/>

                    <button type="submit"
                            className="bg-blue-500 text-white px-4 py-2 rounded-md shadow mt-2"
                            disabled={processing}>
                        Submit
                    </button>
                </form>
            )}
        </div>
    );
}

export default JobFeedback;

