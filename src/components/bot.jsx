"use client";

import { useState } from "react";
import TaxChatbot from "./chatBot";
import TaxSaverBot from "./taxSaverBot";

export default function Bot() {
    const [showChatBot, setShowChatBot] = useState(false)
    const [initialChat, setInitialChat] = useState(false)


    return (<>
        {showChatBot ?
            <TaxChatbot initialChat={initialChat} /> :
            <TaxSaverBot setShowChatBot={setShowChatBot} setInitialChat={setInitialChat} />
        }
    </>)
}