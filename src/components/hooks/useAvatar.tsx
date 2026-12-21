import { ReactNode } from 'react'
import gravatar from 'gravatar'
import AvatarPlaceholder from '../ui/AvatarPlaceholder'

const useAvatar = (email?: string | null): { avatar: ReactNode } => {
    const avatar: ReactNode = email ? (
        <img
            className="w-full h-full object-cover"
            src={gravatar.url(email, { s: '200', r: 'pg', d: 'mp' })}
            alt="User avatar"
        />
    ) : (
        <AvatarPlaceholder />
    )

    return { avatar }
}

export default useAvatar
