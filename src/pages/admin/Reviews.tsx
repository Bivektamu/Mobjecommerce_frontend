// import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid';

import { stripTypename } from '@apollo/client/utilities'
import ReviewTile from '../../components/admin/review/ReviewTile'
import { IoIosSearch } from "react-icons/io";
import { GET_REVIEWS } from '../../data/query/reviews.query'
import { useStoreDispatch } from '../../store'
import { DetailedReview, Toast, Toast_Vairant } from '../../store/types'
import { useQuery } from '@apollo/client'
import { addToast } from '../../store/slices/toastSlice';
import ProgressLoader from '../../components/ui/ProgressLoader';
import useSearch from '../../components/hooks/useSearch';
import { Helmet } from 'react-helmet-async';

const Reviews = () => {

    const dispatch = useStoreDispatch()

    const { data, loading, error, refetch } = useQuery(GET_REVIEWS)
    const { filteredData, setParams, params } = useSearch(stripTypename(data?.reviews))


    if (error) {
        const newToast: Toast = {
            id: uuidv4(),
            variant: Toast_Vairant.DANGER,
            msg: error.message
        }
        dispatch(addToast(newToast))
    }
    const reviews: DetailedReview[] = filteredData as DetailedReview[]

    if (loading)
        return <ProgressLoader />
    return (

        <div className='bg-white lg:rounded-lg'>
            <Helmet>
                <title>Review Management | Manage Reviews   |   Mobje Commerce</title>
            </Helmet>
            <div className="flex justify-between md:p-4 pt-0 lg:p-8 items-center bg-regal-white lg:bg-inherit">
                <p className="font-semibold">Reviews</p>
                <div className='relative'>
                    <IoIosSearch className='size-6 absolute text-slate-500 top-0 bottom-0 m-auto left-1 z-0' />
                    <input
                        type='text'
                        className='text-black py-2 px-4 rounded cursor-pointer border-slate-400 border-[1px] text-xs text-left outline-none pl-8 w-[260px] relative z-10 bg-transparent'
                        value={params}
                        placeholder='Search by username or product title'
                        onChange={(e) => setParams(e.target.value)}
                    />                </div>
            </div>

            <div className='hidden lg:grid  grid-cols-table-reviews gap-x-8 px-8 py-4 border-t-[1px] border-b-[1px]'>
                  <span className='text-sm text-slate-500 font-medium '>
                    Product
                </span>
                <span className='text-sm text-slate-500 font-medium '>
                    Username
                </span>

                 <span className='text-sm text-slate-500 font-medium '>
                    Email
                </span>

                <span className='text-sm text-slate-500 font-medium text-left'>
                    Review
                </span>

                <span className='text-sm text-slate-500 font-medium'>
                    Rating
                </span>

                <span className='text-sm text-slate-500 font-medium'>
                    Submitted at
                </span>


                <span className='text-sm text-slate-500 font-medium'>
                    Action
                </span>
            </div>

            {
                data?.reviews.length < 1 ?
                    <p className='px-4 xl:px-8 py-8 text-slate-500 text-sm italic bg-regal-white'>There are no reviews yet.</p>
                    :
                    <div className='w-full grid grid-cols-1 gap-y-4 lg:gap-y-0 bg-regal-white'>
                        {
                            reviews.length > 0 ?
                                reviews.map(review =>
                                    <>
                                        <ReviewTile key={review.id} review={review} refetchReview={refetch} />
                                    </>
                                )
                                :
                                <p className='px-8 py-8 text-slate-500 text-sm italic'>Sorry, no review found.</p>

                        }
                    </div>

            }



        </div>
    )
}

export default Reviews