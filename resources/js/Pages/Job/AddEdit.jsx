import {Head, Link, useForm} from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from "@/Components/InputLabel";
import TextInput from "@/Components/TextInput";
import TextArea from "@/Components/TextArea";
import InputError from "@/Components/InputError";
import Checkbox from "@/Components/Checkbox";
import PrimaryButton from "@/Components/PrimaryButton";
import IconsSet from '../../../icons/icon';

export default  function AddEdit({auth,item}) {
    //var item = item;
    const { data, setData,patch, post, processing, errors, reset } = useForm({
        id: item?item.id:'',
        title: item?item.title:'',
        description: item?item.description:'',
    });
    const handleOnChange = (event) => {
        setData(event.target.name, event.target.type === 'checkbox' ? event.target.checked : event.target.value);
    };

    const submitAdd = (e) => {
        e.preventDefault();
        post(route('items.store'));
    };
    const submitEdit = (e) => {
        e.preventDefault();
        patch(route('items.update',{id:item.id}));
    };
    return(
        <AuthenticatedLayout
            auth={auth}
            header={""}
        >
            <Head title="Item" />
            <div className="py-12">
                <div className="xl:container mx-auto sm:px-6 lg:px-8 space-y-6">
                    <div className="flex justify-center bg-gray-100">
                        <div className="w-full max-w-lg mx-auto">
                            {item && item.id > 0 && 
                                <Link href={`/items`} className='text-sm font-medium flex items-center back-action'><IconsSet.LeftIcon /> Back to listing</Link>
                            }
                            <div className="bg-white rounded-md py-4 px-6 mt-2">
                                <div className="border-gray-300 border-b border-solid mb-3">
                                    <h3 className='pb-2 text-[18px] font-medium'>{item && item.id > 0 ? 'Edit':'Add' } Item</h3>
                                </div>
                                <form onSubmit={item? submitEdit:submitAdd}>
                                    <div>
                                        <InputLabel htmlFor="title" value="Title" />
                                        <TextInput
                                            id="title"
                                            name="title"
                                            value={data.title}
                                            className="mt-1 block w-full mb-3"
                                            autoComplete="title"
                                            isFocused={true}
                                            onChange={handleOnChange}

                                        />

                                        <InputError message={errors.title} className="mt-2" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor="description" value="Description" />
                                        <TextArea
                                            id="description"
                                            name="description"
                                            value={data.description}
                                            className="mt-1 block w-full"
                                            autoComplete="title"
                                            isFocused={true}
                                            onChange={handleOnChange}
                                        />

                                        <InputError message={errors.description} className="mt-2" />
                                    </div>
                                    <div className="flex items-center justify-end mt-4">
                                        <Link href={`/items`} className='inline-flex items-center px-4 py-2 bg-red-500 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-700 focus:bg-red-600 active:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition ease-in-out duration-150'>Cancel </Link>
                                        <PrimaryButton className="ml-4" disabled={processing}>
                                        Submit
                                        </PrimaryButton>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>

    );
}
