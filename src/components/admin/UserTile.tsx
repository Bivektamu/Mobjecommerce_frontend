import { MouseEvent, useEffect, useState } from 'react'
import { Toast, Toast_Vairant, User } from '../../store/types'
import { v4 as uuidv4 } from 'uuid'
import useAvatar from '../hooks/useAvatar'
import { useMutation } from '@apollo/client'
import { DELETE_USER } from '../../data/mutation/users.mutation'
import { addToast } from '../../store/slices/toastSlice'
import { useStoreDispatch } from '../../store'
import Modal from '../layout/Modal'
type Props = {
    user: User
    refetchUsers: () => void
}

const UserTile = ({ user, refetchUsers }: Props) => {
    const [deleteuser] = useMutation(DELETE_USER)
    const dispatch = useStoreDispatch()

    const { avatar, setAvatarEmail } = useAvatar()
    const [showModal, setShowModal] = useState(false)
    const [userAddress, setUserAddress] = useState('Not Available')

    useEffect(() => {
        if (user.email) {
            setAvatarEmail(user.email)
        }
    }, [user.email, setAvatarEmail])

    useEffect(() => {
        if (user.address.length > 0) {
            const defaultAddress = user.address.find((add) => add.setAsDefault)
            setUserAddress(
                ` ${defaultAddress?.building ? defaultAddress.building + ',' : ''} ${defaultAddress?.street}, ${defaultAddress?.city}, ${defaultAddress?.state.toUpperCase()}, ${defaultAddress?.postcode} `,
            )
        }
    }, [user.address])

    const deleteHandler = async (e: MouseEvent<HTMLButtonElement>) => {
        e.preventDefault()
        try {
            const { data } = await deleteuser({
                variables: {
                    deleteUserId: user.id,
                },
            })

            if (data?.deleteUser) {
                const { deleteUser } = data
                if (deleteUser.success) {
                    const newToast: Toast = {
                        id: uuidv4(),
                        variant: Toast_Vairant.SUCCESS,
                        msg: 'User successfully deleted',
                    }
                    refetchUsers?.()
                    dispatch(addToast(newToast))
                    setShowModal(false)
                } else if (deleteUser.message) {
                    const newToast: Toast = {
                        id: uuidv4(),
                        variant: Toast_Vairant.INFO,
                        msg: deleteUser.message,
                    }
                    dispatch(addToast(newToast))
                }
            }
        } catch (error) {
            if (error instanceof Error) {
                const newToast: Toast = {
                    id: uuidv4(),
                    variant: Toast_Vairant.WARNING,
                    msg: error.message,
                }
                dispatch(addToast(newToast))
            }
        }
    }

    return (
        <>
            <div className="grid grid-cols-1 lg:grid-cols-table-users px-4 lg:px-8 py-4 border-b-[1px] items-start gap-x-4 gap-y-1 lg:gap-y-0 bg-white shadow lg:shadow-none rounded lg:rounded-none">
                <div className="rounded-full size-16 lg:size-8 overflow-hidden mx-auto lg:mx-0 mb-4 md:absolute  lg:static">
                    {avatar}
                </div>
                <div className="grid gap-4 lg:gap-0 md:pl-20 lg:pl-0  grid-cols-3 lg:grid-cols-1 ">
                    <span className="font-semibold text-slate-500 text-xs md:text-sm block lg:hidden">
                        Name
                    </span>

                    <span className="text-xs md:text-sm text-slate-500 col-span-2">
                        {user.firstName + ' ' + user.lastName}
                    </span>
                </div>

                <div className="grid gap-4 lg:gap-0 md:pl-20 lg:pl-0  grid-cols-3 lg:grid-cols-1 ">
                    <span className="font-semibold text-slate-500 text-xs md:text-sm block lg:hidden">
                        Email
                    </span>

                    <span className="text-xs md:text-sm text-slate-500 break-all col-span-2">
                        {user.email}
                    </span>
                </div>

                <div className="grid gap-4 lg:gap-0 md:pl-20 lg:pl-0  grid-cols-3 lg:grid-cols-1 ">
                    <span className="font-semibold text-slate-500 text-xs md:text-sm block lg:hidden">
                        Shipping Address
                    </span>
                    <span className="text-xs md:text-sm text-slate-500 capitalize col-span-2 break-normal">
                        {userAddress}
                    </span>
                </div>

                <div className="grid gap-4 lg:gap-0 md:pl-20 lg:pl-0  grid-cols-3 lg:grid-cols-1 ">
                    <span className="font-semibold text-slate-500 text-xs md:text-sm block lg:hidden">
                        Registered Date
                    </span>
                    <span className="text-xs md:text-sm text-slate-500 col-span-2">
                        {new Date(user.registeredDate).toLocaleString().split(',')[0]}
                    </span>
                </div>

                <button
                    onClick={() => setShowModal(true)}
                    className="bg-black text-white py-2 px-4 rounded text-center cursor-pointer text-xs xl:text-sm md:ml-20 lg:ml-0 mt-4 "
                >
                    Delete
                </button>
            </div>

            <Modal isOpen={showModal} close={() => setShowModal(false)}>
                <div className="text-center">
                    <p className="mb-6 font-medium text-xs md:text-sm">
                        Are you sure you want to delete {user.firstName} {user.lastName} ?
                    </p>
                    <div className="flex gap-x-4 justify-center">
                        <button
                            className="border-slate-600 border px-4 text-sm lg:text-base py-2 rounded"
                            onClick={() => setShowModal(false)}
                        >
                            Cancel
                        </button>
                        <button
                            className="bg-black text-white px-4 text-sm lg:text-base py-2 rounded"
                            onClick={deleteHandler}
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    )
}

export default UserTile
