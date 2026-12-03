export const errorDetailObjectArray =
[
    {
        errorCode: 1,
        name: '',
        errorMsg: "",
        undelineColorCode: "",
        highlightColorCode: "",
        cardCircleColor:"",
        order: 127
    },
    {
        errorCode: 2,
        name: 'SUB_VERB_AGREEMENT_ERROR',
        errorMsg: "কর্তা-ক্রিয়ার সম্পর্ক",
        undelineColorCode: "#F1B6B6",
        highlightColorCode: "#FAE6E6",
        cardCircleColor: "korta_kriyar_shomporko",
        order: 2
    },
    {
        errorCode: 4,
        name: "SHADHU_CHOLITO_MIXING_ERROR",
        errorMsg: "সাধু-চলিত মিশ্রণ",
        undelineColorCode: "#9AB8E4",
        highlightColorCode: "#DCE6E6",
        cardCircleColor: "shadhu_cholito",
        order: 8
    },
    {
        errorCode: 8,
        name: "PUNCTUATION_ERROR (যতি/ছেদ চিহ্নের প্রয়োগজনিত ভুল)",
        errorMsg: "যতিচিহ্ন",
        undelineColorCode: "#D297CA",
        highlightColorCode: "#EFDBED",
        cardCircleColor: "zotichinho",
        order: 6
    },
    {
        errorCode: 16,
        name: "NON_WORD_ERROR",
        errorMsg: "বানান সঠিক নয়",
        undelineColorCode: "#EC411B",
        highlightColorCode: "#E7AB9E",
        cardCircleColor: "banan_shothik_noy",
        order: 11
    },
    {
        errorCode: 32,
        name: "UNKNOWN_WORD_ERROR",
        errorMsg: "বিবিধ",
        undelineColorCode: "#2484C4",
        highlightColorCode: "#B3D4EA",
        cardCircleColor: "bibidho",
        order: 13
    },
    {
        errorCode: 64,
        name: "INFLECTION_ERROR (প্রত্যয়-বিভক্তি/অধিযোজন প্রয়োগে অসঙ্গতি) - nirdeshok",
        errorMsg: "প্রত্যয়-বিভক্তি",
        undelineColorCode: "#55BBAD",
        highlightColorCode: "#C4E7E2",
        cardCircleColor: "prottoy_bivokti",
        order: 5
    },
    {
        errorCode: 128,
        name: "NO_SPACE_ERROR (একাধিক শব্দের মাঝে ফাঁকা না রাখা)",
        errorMsg: "ফাঁকা হবে",
        undelineColorCode: "#9966FF",
        highlightColorCode: "#DBCAFF",
        cardCircleColor: "faka_hobe",
        order: 3
    },
    {
        errorCode: 256,
        name: "EXTAR_SPACE_ERROR (এক শব্দের মাঝে ফাঁকা রাখা)",
        errorMsg: "ফাঁকা হবে না",
        undelineColorCode: "#FFCC00",
        highlightColorCode: "#FFEDA6",
        cardCircleColor: "faka_hobe_na",
        order: 4
    },
    {
        errorCode: 512,
        name: "INAPPROPRIATE_WORD_USAGE_ERROR (যথার্থ শব্দ প্রয়োগ না করায় ভুল)",
        errorMsg: "যথার্থ শব্দ বসেনি",
        undelineColorCode: "#FF00A0",
        highlightColorCode: "#FFA6DE",
        cardCircleColor: "zothartho_shobdo_bosheni",
        order: 1
    },
    {
        errorCode: 1024,
        name: "PREPOSITION_CONJUNCTION_ERROR (অব্যয় প্রয়োগে অসঙ্গতি)",
        errorMsg: "অব্যয়",
        undelineColorCode: "#79BF8B",
        highlightColorCode: "#D0E9D7",
        cardCircleColor: "obboy",
        order: 9
    },
    {
        errorCode: 2048,
        name: "REPETITION_ERROR (পুনরুক্ত বা বাহুল্যজনিত ভুল)",
        errorMsg: "বাহুল্য",
        undelineColorCode: "#D5A676",
        highlightColorCode: "#F0E0CF",
        cardCircleColor: "bahulyo",
        order: 7
    },
    {
        errorCode: 4096,
        name: "QUALITY_SENTENCE_ERROR (বাক্যের গুণগত ভুল (আকাঙ্ক্ষা/আসত্তি/যোগ্যতা))",
        errorMsg: "বাক্যের গুণ",
        undelineColorCode: "#BCBC43",
        highlightColorCode: "#E8E88D",
        cardCircleColor: "bakker_goon",
        order: 10
    },
    {
        errorCode: 8192,
        name: "REAL_WORD_ERROR",
        errorMsg: "কনটেক্সট ভুল",
        undelineColorCode: "#FF8000",
        highlightColorCode: "#FFD3A6",
        cardCircleColor: "context_vul",
        order: 12
    }
].sort((r1,r2) => r1.order-r2.order);

export function getErrorInformationList(errCode)
{
    for (let i = 0; i < errorDetailObjectArray.length; i++)
    {
        let errorInfoObject = errorDetailObjectArray[i];
        if ((errCode & errorInfoObject.errorCode) == errorInfoObject.errorCode)
        {
            return errorInfoObject;
        }
    }
}
