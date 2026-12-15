type ButtonContent = {
    text: string;
    href?: string;          // id of the section to scroll to, e.g. "#contactSection"
    onClick?: () => void;
}

function Button({ text, href, onClick }: ButtonContent) {
    const handleClick = () => {
        onClick?.()
        if (href) document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
    }
    return (
        <>
            <button type="button" onClick={handleClick}>{text}</button>
        </>
    )
}
export default Button;