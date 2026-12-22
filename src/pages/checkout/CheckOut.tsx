import { useEffect, useMemo, useState } from 'react'
import { useStoreDispatch } from '../../store/index'
import { useAuth } from '../../store/slices/authSlice'
import { Elements } from '@stripe/react-stripe-js'
import { LiaSpinnerSolid } from 'react-icons/lia'

import {
    Address,
    BillingDetails,
    CheckOutDetails,
    OrderInput,
    PaymentIntent,
    Status,
    Toast_Vairant,
    ValidateSchema,
} from '../../store/types'
import { Navigate, useLocation } from 'react-router-dom'
import Preloader from '../../components/ui/Preloader'
import { useMutation, useQuery } from '@apollo/client'
import PageWrapper from '../../components/ui/PageWrapper'
import { getUser, useUser } from '../../store/slices/userSlice'
import ShippingAndBilling from '../../components/checkout/ShippingAndBilling'
import OrderSummary from '../../components/checkout/OrderSummary'
import { CREATE_PAYMENT_INTENT } from '../../data/payment.graphql'
import { GET_USER_ADDRESSES } from '../../data/query/user.query'
import PaymentForm from '../../components/forms/PaymentForm'
import validateForm from '../../utils/validate'
import { Helmet } from 'react-helmet-async'
import { addToast } from '../../store/slices/toastSlice'
import { v4 } from 'uuid'
import { stripePromise } from '../../lib/stripe'
import { stripTypename } from '@apollo/client/utilities'

const isOrderInput = (value: unknown): value is OrderInput => {
    if (typeof value !== 'object' || value == null) return false
    return (
        'userId' in value &&
        typeof value.userId === 'string' &&
        'items' in value &&
        Array.isArray(value.items) &&
        'subTotal' in value &&
        typeof value.subTotal === 'number' &&
        'tax' in value &&
        typeof value.tax === 'number' &&
        'total' in value &&
        typeof value.total === 'number'
    )
}

const Checkout = () => {
    const dispatch = useStoreDispatch()
    const { user, status } = useUser()
    const { user: authUser } = useAuth()

    const location = useLocation()
    const [clientSecret, setClientSecret] = useState<string | null>(null)
    const [emailError, setEmailError] = useState<string | null>(null)
    const [billingCheck, setBillingCheck] = useState(true)
    const [checkoutDetails, setCheckOutDetails] = useState<CheckOutDetails>({
        shipping: null,
        email: '',
        billing: null,
        items: [],
    })

    const orderFromRouter: unknown = location.state?.order

    const newOrder: OrderInput | null = isOrderInput(orderFromRouter) ? orderFromRouter : null

    const { data: addressData, loading: addressesLoading } = useQuery<{
        userAddresses: Address[]
    }>(GET_USER_ADDRESSES)

    const addresses = useMemo<Address[]>(() => {
        if (!addressData?.userAddresses) return []
        const { userAddresses } = stripTypename(addressData)
        return userAddresses
    }, [addressData])

    const defaultAddress = useMemo(
        () => addresses.find((address) => address.setAsDefault) ?? addresses[0] ?? null,
        [addresses],
    )

    const shipping = useMemo(() => {
        const selected = checkoutDetails.shipping
        const stillExists = selected && addresses.some((address) => address.id === selected.id)

        if (selected && (stillExists || !user)) return selected
        return defaultAddress
    }, [addresses, checkoutDetails.shipping, defaultAddress, user])
    const email = user?.email ?? checkoutDetails.email

    const billing = useMemo<BillingDetails | null>(() => {
        if (!billingCheck) return checkoutDetails.billing
        if (!shipping) return null

        const { id: _id, label: _label, setAsDefault: _set, ...address } = shipping
        return address
    }, [billingCheck, checkoutDetails.billing, shipping])

    const [createPaymentIntent, { loading }] = useMutation(CREATE_PAYMENT_INTENT, {
        onCompleted(data) {
            const secret: string | undefined = data?.createPaymentIntent?.clientSecret

            if (!secret) {
                dispatch(
                    addToast({
                        id: v4(),
                        variant: Toast_Vairant.DANGER,
                        msg: 'Unable to start payment. Please try again.',
                    }),
                )
                return
            }

            setClientSecret(secret)
        },
        onError(error) {
            dispatch(
                addToast({
                    id: v4(),
                    variant: Toast_Vairant.DANGER,
                    msg: error.message,
                }),
            )
        },
    })

    const stripeOptions = useMemo(() => {
        if (clientSecret) {
            return {
                clientSecret,
            }
        }
        return null
    }, [clientSecret])

    useEffect(() => {
        if (status === Status.IDLE && authUser) dispatch(getUser(authUser?.id))
    }, [status, authUser, dispatch])

    const disabled = loading || !shipping || !billing || !(user || email)

    const clickHandler = () => {
        if (!shipping || !billing || !newOrder || newOrder.items.length < 1) return

        const validateSchema: ValidateSchema<unknown>[] = [
            {
                name: 'email',
                type: 'email',
                value: email,
            },
        ]
        if (!user) {
            const error = validateForm(validateSchema)
            if (Object.keys(error).length > 0) return setEmailError(error.email)
        }

        if (!clientSecret) {
            const input: PaymentIntent = {
                items: newOrder.items,
                shippingAddress: shipping,
                billingAddress: billing,
            }
            if (email) {
                input.email = email
            }

            createPaymentIntent({
                variables: {
                    input,
                },
            })
        }
    }

    if (!newOrder || newOrder.items.length < 1) return <Navigate to="/" replace />
    if (status === Status.PENDING) return <Preloader />

    return (
        <PageWrapper>
            <Helmet>
                <title>Checkout | Secure Checkout | Mobje Commerce</title>
            </Helmet>

            <section id="breadcrums" className="px-4">
                <div className="lg:py-14 py-6 container mx-auto">
                    <h2 className="md:text-2xl text-lg font-bold md:mb-4 mb-2">Checkout</h2>
                </div>
            </section>

            <section className="w-full bg-white flex justify-center items-center px-4">
                <div className="container md:pt-16 pt-8 md:pb-36 pb-16 flex xl:gap-28 gap-10 md:flex-row flex-col">
                    {!stripeOptions ? (
                        <div className="xl:w-2/3 md:w-1/2 w-full">
                            {!user && (
                                <div className="mb-8">
                                    <h4 className="text-left font-semibold md:text-xl text-lg mb-4">
                                        Contact Information
                                    </h4>
                                    <fieldset>
                                        <label
                                            htmlFor="email"
                                            className="capitalize text-left font-medium text-slate-600 md:text-sm text-xs block mb-2"
                                        >
                                            Email
                                        </label>
                                        <input
                                            type="text"
                                            className="border-[1px] outline-none bg-slate-50 block px-3 py-2 rounded w-full max-w-[400px] md:text-sm text-xs placeholder:font-normal"
                                            value={email}
                                            onChange={(e) => {
                                                setEmailError(null)
                                                setCheckOutDetails((prev) => ({
                                                    ...prev,
                                                    email: e.target.value,
                                                }))
                                            }}
                                        />
                                        {emailError && (
                                            <span className="text-red-500 text-xs text-left block mt-2">
                                                {emailError}
                                            </span>
                                        )}
                                    </fieldset>
                                </div>
                            )}

                            <ShippingAndBilling
                                addresses={addresses}
                                addressesLoading={addressesLoading}
                                shipping={shipping}
                                billing={billing}
                                billingCheck={billingCheck}
                                setShipping={(address) =>
                                    setCheckOutDetails((prev) => ({ ...prev, shipping: address }))
                                }
                                setBilling={(nextBilling) =>
                                    setCheckOutDetails((prev) => ({
                                        ...prev,
                                        billing: nextBilling,
                                    }))
                                }
                                setBillingCheck={setBillingCheck}
                            />

                            {
                                <button
                                    disabled={disabled}
                                    type="button"
                                    onClick={clickHandler}
                                    className={`relative w-full  md:w-[200px]  py-2 px-4 rounded text-center cursor-pointer text-sm md:text-base mt-16 ${!disabled ? 'bg-black text-white' : 'disabled'}`}
                                >
                                    Continue
                                    {loading && (
                                        <LiaSpinnerSolid className="size-6 absolute right-4 top-0 bottom-0 m-auto animate-spin" />
                                    )}
                                </button>
                            }
                        </div>
                    ) : (
                        <div className="xl:w-2/3 md:w-1/2 w-full">
                            <Elements stripe={stripePromise} options={stripeOptions}>
                                <PaymentForm billing={billing!} total={newOrder.total} />
                            </Elements>
                        </div>
                    )}
                    <OrderSummary order={newOrder} />
                </div>
            </section>
        </PageWrapper>
    )
}

export default Checkout
