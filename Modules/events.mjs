import { CommandLog, MessageLog, Log } from "../Utils/logger.mjs";
import { client } from "../bot.mjs";
import "discord.js";
/**
 *
 * @param {string} serverId
 * @param {number} startDate Start of the events to schedual
 * @param {number} timeFrame How long the event itself is
 * @param {boolean} repeat
 * @param {number} endDate Last event date/time
 */
export async function CreateEvent(serverId, startDate, timeFrame, repeat, endDate) {
	if (repeat) {
	}
}

/**
 *
 * @param {string} serverId
 * @param {number} eventId
 */
export async function DeleteEvent(serverId, eventId) {}

/**
 *
 * @param {string} serverId
 * @param {number} eventId
 */
export async function EditEvent(serverId, eventId) {}
