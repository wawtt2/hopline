import { describe, it } from "bun:test"
import "should"
import { HoplineError, HoplineErrorType } from "../HoplineError"

describe("HoplineError", () => {
	describe("getErrorType", () => {
		it("should return QuotaExceeded when code is INFERENCE_CAP_ERROR", () => {
			const err = new HoplineError({ message: "Inference cap reached", code: "INFERENCE_CAP_ERROR" })
			HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.QuotaExceeded)
		})

		it("should return Entitlement for the SDK ClinePass subscription message", () => {
			const err = new HoplineError(
				"No access to ClinePass subscription models yet. Subscribe to ClinePass, the low cost open weights model coding plan:",
			)

			HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.Entitlement)
		})

		it("should return Entitlement for the SDK ClinePass subscription message with a different app URL", () => {
			const err = new HoplineError(
				"No access to ClinePass subscription models yet. Subscribe to ClinePass, the low cost open weights model coding plan:",
			)

			HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.Entitlement)
		})

		it("should return Entitlement for the raw required-plan message", () => {
			const err = new HoplineError("403 Error 403: the user is not subscribed to required model plan")

			HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.Entitlement)
		})

		it("should classify the SDK org individual subscription message separately", () => {
			const err = new HoplineError(
				"Organization accounts cannot use ClinePass subscriptions. Go to /account -> change account to switch to your personal account for ClinePass",
			)

			HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.OrgClinePassRestriction)
		})

		it("should classify the raw organization individual subscription message separately", () => {
			const err = new HoplineError(
				"403 Error 403: organization accounts cannot use individual model inference subscriptions",
			)

			HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.OrgClinePassRestriction)
		})

		it("should classify ClinePass period limit messages separately", () => {
			const err = new HoplineError(
				"You have reached your weekly Hoplinepass limit. The limit resets in 7d, please try again later.",
			)

			HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.ClinePassLimit)
		})

		it("should classify nested ClinePass period limit messages separately", () => {
			const err = new HoplineError({
				message: "403 Error 403",
				error: {
					message: "You have reached your monthly ClinePass limit. The limit resets in 12h, please try again later.",
				},
			})

			HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.ClinePassLimit)
		})

		it("should classify daily Hopline free model limits separately", () => {
			const err = new HoplineError(
				"Error: Error 429: Daily free limit reached on model deepseek/deepseek-v4-flash. Try again in 23h 59m",
			)

			HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.HoplineFreeModelLimit)
		})

		it("should classify the host-stamped promotion-ended code as HoplineFreePromotionEnded", () => {
			// reshapeErrorForWebview stamps this code when the active model is a
			// retired hopline-free/ id (see message-translator).
			const err = new HoplineError({
				message: "Model not found",
				code: "hopline_free_promotion_ended",
			})

			HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.HoplineFreePromotionEnded)
		})

		it("should classify model-not-found for a hopline-free model as HoplineFreePromotionEnded", () => {
			const err = new HoplineError({ message: "Error 404: Model not found" }, "hopline-free/glm-5")

			HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.HoplineFreePromotionEnded)
		})

		it("should prefer HoplineFreePromotionEnded over Auth for a 404 with a hopline-free model", () => {
			// A 404 falls inside the generic 401-428 auth-status range; the
			// promotion-ended classification must win.
			const err = new HoplineError({ message: "Error 404: Model not found", status: 404 }, "hopline-free/glm-5")

			const result = HoplineError.getErrorType(err)
			result!.should.equal(HoplineErrorType.HoplineFreePromotionEnded)
		})

		it("should keep model-not-found for a non-free model on the generic path", () => {
			const err = new HoplineError({ message: "Error 404: Model not found", status: 404 }, "deepseek/deepseek-v4-flash")

			const result = HoplineError.getErrorType(err)
			;(result !== HoplineErrorType.HoplineFreePromotionEnded).should.be.true()
		})

		it("should not classify unrelated hopline-free errors as HoplineFreePromotionEnded", () => {
			const err = new HoplineError({ message: "Network error: socket hang up" }, "hopline-free/glm-5")

			const result = HoplineError.getErrorType(err)
			;(result !== HoplineErrorType.HoplineFreePromotionEnded).should.be.true()
		})

		describe("HTTP status", () => {
			// A BYOK provider answering with a bare status: the message carries
			// no auth / rate-limit wording, so the status alone decides.
			const withStatus = (status: number, message = `Request failed with status code ${status}`) =>
				new HoplineError({ message, status }, "qwen3-coder", "openai-compatible")

			it("classifies 401 and 403 as Auth", () => {
				for (const status of [401, 403]) {
					HoplineError.getErrorType(withStatus(status))!.should.equal(HoplineErrorType.Auth)
				}
			})

			it("leaves 407 on the generic row: the proxy rejected credentials, not the provider", () => {
				;(HoplineError.getErrorType(withStatus(407)) === undefined).should.be.true()
			})

			it("classifies 402 as Balance, not Auth", () => {
				HoplineError.getErrorType(withStatus(402))!.should.equal(HoplineErrorType.Balance)
			})

			it("classifies 404, 405 and 410 as NotFound, not Auth", () => {
				for (const status of [404, 405, 410]) {
					HoplineError.getErrorType(withStatus(status))!.should.equal(HoplineErrorType.NotFound)
				}
			})

			it("leaves 400, 413 and 422 unclassified so the generic row shows the real status", () => {
				for (const status of [400, 413, 422]) {
					;(HoplineError.getErrorType(withStatus(status)) === undefined).should.be.true()
				}
			})

			it("still classifies 429 by its rate-limit wording", () => {
				HoplineError.getErrorType(withStatus(429, "Error 429: Too many requests"))!.should.equal(
					HoplineErrorType.RateLimit,
				)
			})

			it("lets the HTTP status override axios' ERR_BAD_REQUEST code", () => {
				// axios stamps ERR_BAD_REQUEST on every 4xx; a 404 carrying it is
				// still a not-found answer.
				const err = new HoplineError({
					message: "Request failed with status code 404",
					status: 404,
					code: "ERR_BAD_REQUEST",
				})

				HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.NotFound)
			})

			it("keeps ERR_BAD_REQUEST without a status as Auth", () => {
				const err = new HoplineError({ message: "Request failed", code: "ERR_BAD_REQUEST" })

				HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.Auth)
			})

			it("keeps message-based auth detection for status-less errors", () => {
				HoplineError.getErrorType(new HoplineError("Invalid API key"))!.should.equal(HoplineErrorType.Auth)
			})

			it("keeps message-based auth detection for statuses outside the dedicated sets", () => {
				// Gemini answers an invalid key with HTTP 400, not 401; only the
				// wording identifies it as a credential problem.
				const err = new HoplineError(
					{ message: "API key not valid. Please pass a valid API key.", status: 400 },
					"gemini-2.5-pro",
					"gemini",
				)

				HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.Auth)
			})

			it("classifies a serialized 404 payload parsed by the webview as NotFound", () => {
				// llama-swap answers 404 for a model id it no longer serves.
				const payload = JSON.stringify({
					message: 'model "qwen3-coder" not found',
					status: 404,
					providerId: "openai-compatible",
				})

				const err = HoplineError.parse(payload)!
				HoplineError.getErrorType(err)!.should.equal(HoplineErrorType.NotFound)
				err.isErrorType(HoplineErrorType.Auth).should.be.false()
			})
		})
	})
})
