import { ChangeEvent, useState } from 'react'
import { FormError, ValidateSchema } from '../../store/types'
import validateForm from '../../utils/validate'
import ButtonComponent from '../ui/ButtonComponent'

const NewsLetter = () => {
    const [email, setEmail] = useState('')
    const [error, setError] = useState('')
    const [subscribed, setIsSubscribed] = useState(false)
    const [loading, setLoading] = useState(false)

    const clickHandler = async () => {
        setLoading(true)

        await new Promise((resolve) => setTimeout(() => resolve('delay 5s'), 2000))
        const validateSchema: ValidateSchema<unknown>[] = [
            {
                name: 'email',
                type: 'email',
                value: email,
            },
        ]

        const newError: FormError = validateForm(validateSchema)
        setLoading(false)

        if (Object.keys(newError).length > 0) {
            return setError(newError.email)
        }

        setEmail('')
        setIsSubscribed(true)
    }

    const changeHandler = (e: ChangeEvent<HTMLInputElement>) => {
        setError('')

        if (e.target.value) {
            setIsSubscribed(false)
        }
        setEmail(e.target.value)
    }
    return (
        <section id="newsletter" className="px-4">
            <div className="container flex flex-wrap gap-8 justify-between items-center mx-auto md:py-14 py-6">
                <div className="flex flex-col items-start ">
                    <h1 className="mb-4 text-2xl md:text-4xl font-semibold">Join Our Newsletter</h1>
                    <p className="text-xs md:text-base text-slate-600">
                        We love to surprise our subscribers with occasional&nbsp;gifts.
                    </p>
                </div>

                <div className="flex gap-x-4 relative">
                    <div className="relative">
                        <input
                            onChange={changeHandler}
                            value={email}
                            type="text"
                            className="text-black py-2 px-4 rounded  border-slate-400 border-[1px] text-sm text-left outline-none "
                            placeholder="Your email address"
                        />
                    </div>

                    <ButtonComponent clickHandler={clickHandler} type="button" isLoading={loading}>
                        Subscribe
                    </ButtonComponent>

                    {subscribed && (
                        <p className="absolute translate-y-[40px] text-xs text-slate-400">
                            Thank you for your subscription.
                        </p>
                    )}

                    {error && (
                        <span className="text-xs absolute translate-y-[40px] text-red-500">
                            {error}
                        </span>
                    )}

                    <p></p>
                </div>
            </div>
        </section>
    )
}

export default NewsLetter
