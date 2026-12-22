import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useStoreDispatch } from '../../store'
import { getProducts, useProduct } from '../../store/slices/productSlice'

import { Action, Product, Status, Toast, Toast_Vairant } from '../../store/types'
import { v4 as uuidv4 } from 'uuid'
import { addToast } from '../../store/slices/toastSlice'
import { IoIosSearch } from 'react-icons/io'
import ProgressLoader from '../../components/ui/ProgressLoader'
import ProductTile from '../../components/admin/ProductTile'
import useSearch from '../../components/hooks/useSearch'
import { Helmet } from 'react-helmet-async'
const productSearchText = (product: Product) => product.title

const Products = () => {
    const dispatch = useStoreDispatch()

    const { products, status, action, error } = useProduct()

    const { filteredData, setParams, params } = useSearch(products, productSearchText)

    useEffect(() => {
        if (status === Status.IDLE) {
            dispatch(getProducts())
        }
    }, [dispatch, status])

    useEffect(() => {
        if (action !== Action.ADD && action !== Action.EDIT && action !== Action.DELETE) {
            return
        }

        let variant: Toast_Vairant | null = null,
            msg = ''
        switch (action) {
            case Action.EDIT:
                msg = 'Product updated successfully.'
                variant = Toast_Vairant.SUCCESS
                break

            case Action.ADD:
                msg = 'Product added successfully.'
                variant = Toast_Vairant.SUCCESS
                break

            case Action.DELETE:
                variant = Toast_Vairant.SUCCESS
                msg = 'Product deleted successfully.'
                break

            default:
                break
        }

        if (variant) {
            const newToast: Toast = {
                id: uuidv4(),
                variant,
                msg,
            }
            dispatch(addToast(newToast))
        }

        dispatch(getProducts())
    }, [action, dispatch])

    useEffect(() => {
        if (error) {
            const newToast: Toast = {
                id: uuidv4(),
                variant: Toast_Vairant.WARNING,
                msg: error.message,
            }
            dispatch(addToast(newToast))
        }
    }, [error, dispatch])

    if (status == Status.IDLE || status == Status.PENDING) {
        return <ProgressLoader />
    }

    if (status === Status.FULFILLED && action !== Action.FETCH) {
        return <ProgressLoader />
    }

    return (
        <div className=" rounded-lg">
            <Helmet>
                <title>Product Management | Manage Products | Mobje Commerce</title>
            </Helmet>
            <div className="flex justify-between px-4 pb-4 pt-0 xl:p-8 items-center relative bg-regal-white">
                <p className="font-semibold">Products</p>
                <div className="flex gap-x-4 absolute md:static -top-10  justify-between w-full md:w-auto  left-0">
                    <div className="relative ">
                        <IoIosSearch className="size-6 absolute text-slate-500 top-0 bottom-0 m-auto left-1 z-0" />

                        <input
                            type="text"
                            className="text-black py-2 px-4 rounded cursor-pointer border-slate-400 border-[1px] text-xs xl:text-sm text-left outline-none pl-10"
                            value={params}
                            placeholder="Search products by title"
                            onChange={(e) => setParams(e.target.value)}
                        />
                    </div>

                    <Link
                        to="./add"
                        className="bg-black text-white py-2 px-4 rounded text-center cursor-pointer text-xs xl:text-sm"
                    >
                        Add Product
                    </Link>
                </div>
            </div>

            <div className="hidden xl:grid grid-cols-table gap-x-4 px-8 py-4 border-t-[1px] border-b-[1px]  bg-white">
                &nbsp;
                <span className="text-xs xl:text-sm text-slate-500 font-medium">Title</span>
                <span className="text-xs xl:text-sm text-slate-500 font-medium">SKU</span>
                <span className="text-xs xl:text-sm text-slate-500 font-medium">Price</span>
                <span className="text-xs xl:text-sm text-slate-500 font-medium">Categories</span>
                <span className="text-xs xl:text-sm text-slate-500 font-medium">Stock</span>
                <span className="text-xs xl:text-sm text-slate-500 font-medium">Featured</span>
                <span className="text-xs xl:text-sm text-slate-500 font-medium">Action</span>
            </div>

            {products && products.length === 0 && (
                <p className="px-8 py-8 text-slate-500">
                    There are no products. Please add new product.
                </p>
            )}

            <div className="w-full bg-regal-white lg:bg-whtie  xl:pt-0 grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-1 gap-4 xl:gap-0">
                {filteredData && filteredData.length > 0 ? (
                    filteredData.map((product) => (
                        <ProductTile key={product.id} product={product} />
                    ))
                ) : (
                    <p className="px-8 py-8 text-slate-500 text-sm italic">
                        Sorry, no product found.
                    </p>
                )}
            </div>
        </div>
    )
}

export default Products
