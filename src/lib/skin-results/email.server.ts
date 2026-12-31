import { FORMSUBMIT_ENDPOINT, FORMSUBMIT_PAGE_URL } from "../booking-request.ts";
import { SALON } from "../../data/salon.ts";

export async function sendSkinResultsCode(email: string, code: string) {
  const response = await fetch(FORMSUBMIT_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Referer: FORMSUBMIT_PAGE_URL,
      Origin: "https://www.myspa.care",
    },
    body: JSON.stringify({
      _subject: "Your CT Nails & Spa skin results code",
      _template: "table",
      _captcha: "false",
      _replyto: email,
      From: SALON.name,
      "Client email": email,
      Code: code,
      Expires: "10 minutes",
      Note: "This one-time code is for the Your Skin Results portal. sendm8 delivers this notice to the salon inbox. It cannot email an arbitrary client address.",
      _url: FORMSUBMIT_PAGE_URL,
    }),
  });
  return response.ok;
}
