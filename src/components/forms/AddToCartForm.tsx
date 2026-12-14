import { ChangeEvent, FormEvent, useMemo, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import {
    Cart,
    Colour,
    FormError,
    Product,
    Role,
    Size,
    Toast,
    Toast_Vairant,
    ValidateSchema,
} from '../../store/types'
import CircleLoader from '../ui/CircleLoader'
import getClasses from '../../utils/getClasses'
import validateForm from '../../utils/validate'
import SquareLoader from '../ui/SquareLoader'
import { useAuth } from '../../store/slices/authSlice'
import { addToCart, updateCartQuantity, useCart } from '../../store/slices/cartSlice'
import { useStoreDispatch } from '../../store'
import { addToast } from '../../store/slices/toastSlice'
import LikeButton from '../wishList/LikeButton'
import { generateCartProductId } from '../../utils/helpers'

type Props = {
    product: Product | null
}

const ALL_SIZES = [Size.SMALL, Size.MEDIUM, Size.LARGE, Size.EXTRA_LARGE]

function AddToCartForm({ product }: Props) {
    const { cart } = useCart()

    const dispatch = useStoreDispatch()
    const { user } = useAuth()

    const [dynamicFormData, setDynamicFormData] = useState<
        Pick<Cart, 'color' | 'size' | 'quantity'>
    >({
        color: null,
        size: null,
        quantity: 1,
    })

    const [formErrors, setFormErrors] = useState<FormError>({})

    const enrichedFormData = useMemo(() => {
        let temp: Cart = {
            id: '',
            userId: null,
            productId: product?.id || '',
            color: null,
            size: null,
            quantity: 1,
            price: product?.price || null,
            imgUrl: '',
        }
        if (product && Object.keys(product).length > 0) {
            temp = {
                ...temp,
                productId: product?.id,
                price: product?.price,
                imgUrl: product?.imgs[0].url,
            }
        }

        if (user && user.role === Role.CUSTOMER) temp.userId = user.id

        temp = { ...temp, ...dynamicFormData }

        return temp
    }, [product, user, dynamicFormData])

    //code to filter cart items specific to current user
    const userCart: Cart[] = useMemo(() => {
        if (user) {
            return cart.filter(
                (cartItem: Cart) =>
                    cartItem.userId === user.id &&
                    cartItem.productId === enrichedFormData.productId,
            )
        } else {
            return cart.filter(
                (cartItem: Cart) =>
                    !cartItem.userId && cartItem.productId === enrichedFormData.productId,
            )
        }
    }, [user, cart, enrichedFormData.productId])

    const { color, size, quantity } = dynamicFormData

    // code to check if item already exists in cart or not
    const itemExists = useMemo(() => {
        if (color && size) {
            const itemExistsOrNot = userCart.find(
                (item) => item.color === color && item.size === size,
            )
            return itemExistsOrNot ? itemExistsOrNot.id : null
        }
        return null
    }, [color, size, userCart])

    const changeHandler = (
        e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
    ) => {
        if (!product) return

        const { name, value } = e.target

        if (name === 'quantity') {
            if (parseInt(value) > product?.quantity) {
                return
            } else
                setDynamicFormData((prev) => ({
                    ...prev,
                    quantity: Number(value),
                }))
        } else {
            setDynamicFormData((prev) => ({
                ...prev,
                [name]: value,
            }))
        }

        setFormErrors((prev) => {
            if (!prev[name]) return prev
            return { ...prev, [name]: '' }
        })
    }

    const rangeHandler = (type: string) => {
        if (!product) return
        if (type === '-') {
            if (dynamicFormData.quantity > 0) {
                setDynamicFormData((prev) => ({
                    ...prev,
                    quantity: prev.quantity - 1,
                }))
            }
        } else {
            if (dynamicFormData.quantity < product?.quantity) {
                setDynamicFormData((prev) => ({
                    ...prev,
                    quantity: prev.quantity + 1,
                }))
            }
        }
    }

    const submitHandler = (e: FormEvent) => {
        e.preventDefault()

        const validateSchema: ValidateSchema<unknown>[] = [
            {
                name: 'color',
                type: 'text',
                value: color,
                msg: 'Please select color',
            },
            {
                name: 'size',
                type: 'text',
                value: size,
                msg: 'Please select size',
            },

            {
                name: 'quantity',
                type: 'number',
                value: quantity,
                msg: 'Please select quantity',
            },
        ]

        const errors = validateForm(validateSchema)

        if (Object.keys(errors).length > 0) {
            return setFormErrors((prev) => ({ ...prev, ...errors }))
        }

        const toast: Toast = {
            id: uuidv4(),
            variant: Toast_Vairant.SUCCESS,
            msg: 'Item updated on cart',
        }

        if (itemExists) {
            dispatch(
                updateCartQuantity({
                    id: itemExists,
                    quantity,
                }),
            )
        } else {
            if (!enrichedFormData.color || !enrichedFormData.size) return
            const productToAdd = {
                ...enrichedFormData,
                id: generateCartProductId(
                    user?.id || null,
                    enrichedFormData.productId,
                    enrichedFormData.color,
                    enrichedFormData.size,
                ),
            }
            dispatch(addToCart({ ...productToAdd }))
            toast.msg = 'Product added to cart'
        }

        dispatch(addToast(toast))

        setDynamicFormData((prev) => ({
            ...prev,
            color: null,
            size: null,
            quantity: 0,
        }))
    }

    return (
        <form onSubmit={submitHandler}>
            <div className="mb-8">
                <p className="text-sm mb-3 font-medium text-slate-500 uppercase text-wider">
                    Availabe Colours
                </p>
                {!product ? (
                    <CircleLoader />
                ) : (
                    <div className="flex gap-4 items-center">
                        {product?.colors.map((item: Colour) => {
                            const { bgClass, borderClass } = getClasses(item)

                            return (
                                <fieldset key={item}>
                                    <label
                                        htmlFor={item}
                                        className={`w-8 h-8 block rounded-full ${bgClass}  cursor-pointer relative after:content-[""] after:w-10 after:h-10 after:rounded-full  after:absolute after:top-0 after:bottom-0 after:-right-1  after:m-auto ${color === item ? `after:${borderClass} after:border-2` : ''}`}
                                    ></label>
                                    <input
                                        type="radio"
                                        id={item}
                                        name="color"
                                        value={item}
                                        onChange={changeHandler}
                                        className="appearance-none hidden "
                                    />
                                </fieldset>
                            )
                        })}
                    </div>
                )}
                {formErrors.color && (
                    <span className="text-red-500 text-xs">{formErrors.color}</span>
                )}
            </div>

            <fieldset className="mb-8">
                <legend className="font-medium text-slate-600 text-sm block mb-2 w-full uppercase">
                    Select Size
                </legend>
                {!product ? (
                    <SquareLoader square={4} />
                ) : (
                    <>
                        <div className="flex gap-4">
                            {ALL_SIZES.map((item) => (
                                <fieldset key={item}>
                                    <input
                                        type="radio"
                                        onChange={changeHandler}
                                        name="size"
                                        id={item}
                                        value={item}
                                        className="appearance-none hidden"
                                    />
                                    <label
                                        htmlFor={item}
                                        className={`w-8 block flex items-center justify-center h-8 text-sm font-medium rounded cursor-pointer border-[1px] ${product?.sizes.indexOf(item) < 0 ? 'bg-cultured pointer-events-none text-slate-400' : size === item ? 'bg-slate-200' : ''}`}
                                    >
                                        {item}
                                    </label>
                                </fieldset>
                            ))}
                        </div>
                        {formErrors.size && (
                            <span className="text-red-500 text-xs">{formErrors.size}</span>
                        )}
                    </>
                )}
            </fieldset>

            <fieldset className="mb-8">
                <label
                    htmlFor="quantity"
                    className="font-medium text-slate-600 text-sm block mb-2 w-full uppercase"
                >
                    Quantity
                </label>
                <div className="flex items-center gap-4 w-min  justtify-start border-cultured border-[2px] rounded px-4 py-2">
                    <button
                        type="button"
                        className="w-6 h-6 relative"
                        onClick={() => rangeHandler('-')}
                    >
                        <span className="w-4 h-[2px] bg-slate-600 absolute top-0 bottom-0 m-auto left-0 right-0"></span>
                    </button>

                    <input
                        type="number"
                        name="quantity"
                        value={quantity}
                        onChange={changeHandler}
                        className="w-[50px] text-center outline-none "
                    />

                    <button
                        type="button"
                        className="w-6 h-6 relative"
                        onClick={() => rangeHandler('+')}
                    >
                        <span className="w-4 h-[2px] bg-slate-600 absolute top-0 bottom-0 m-auto left-0 right-0"></span>
                        <span className="h-4 w-[2px] bg-slate-600 absolute top-0 bottom-0 m-auto left-0 right-0"></span>
                    </button>
                </div>
                {formErrors.quantity && (
                    <span className="text-red-500 text-xs">{formErrors.quantity}</span>
                )}

                {itemExists && (
                    <span className="text-xs italic text-slate-400 block pt-4">
                        You have this item with exact specification in cart.
                        <br /> View in cart or update quantity.
                    </span>
                )}
            </fieldset>

            <button
                type="submit"
                className={`w-[200px]  py-2 px-4 rounded text-center cursor-pointer text-sm ${product?.stockStatus ? 'bg-black text-white' : 'pointer-events-none bg-cultured text-slate-500'}`}
            >
                {itemExists ? 'Update ' : 'Add to '}
                Cart
            </button>

            {product && <LikeButton productId={product.id} />}
        </form>
    )
}

export default AddToCartForm
