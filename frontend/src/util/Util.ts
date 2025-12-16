import type { Measures, Optional } from "@lrd/e3-sdk";
import { Defaults } from "blcc-format/Defaults";
import { type Alternative, DollarMethod, FuelType, type ID } from "blcc-format/Format";
import type { EscalationRateResponse } from "blcc-format/schema";
import Decimal from "decimal.js";
import { Match } from "effect";
import type { Observable } from "rxjs";
import type { AjaxResponse } from "rxjs/internal/ajax/AjaxResponse";
import { ajax } from "rxjs/internal/ajax/ajax";
import { map } from "rxjs/operators";

export const dollarFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
});

export const dollarFormatterPrecise = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 100,
});

export const numberFormatterPrecise = Intl.NumberFormat("en-US", {
    maximumFractionDigits: 100,
});

export const numberFormatter = Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
});

export const wholeNumberFormatter = Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
});

export const percentFormatter = Intl.NumberFormat("en-US", {
    style: "percent",
    minimumFractionDigits: 2,
});

export function getOptionalTag<T = number>(
    measures: Measures[],
    tag: string,
    map: ((value: number) => T) | undefined = undefined,
): { [key: string]: T } {
    return measures.reduce((acc, next, i) => {
        const value = next.totalTagFlows[tag];
        // @ts-ignore
        acc[i.toString()] = map === undefined ? value : map(next.totalTagFlows[tag]);
        return acc;
    }, {});
}

export function getOptionalTagByAltId<T = number>(
    measures: Measures[],
    tag: string,
    map: ((value: number) => T) | undefined = undefined,
): { [key: string]: T } {
    return measures.reduce((acc, next, i) => {
        const value = next.totalTagFlows[tag];
        // @ts-ignore
        acc[next.altId] = map === undefined ? value : map(next.totalTagFlows[tag]);
        return acc;
    }, {});
}

export function getQuantitySumTag<T = number>(
    measures: Measures[],
    tag: string,
    map: ((value: number) => T) | undefined = undefined,
): { [key: string]: T } {
    return measures.reduce((acc, next, i) => {
        const value = next.quantitySum[tag];
        // @ts-ignore
        acc[i.toString()] = map === undefined ? value : map(next.quantitySum[tag]);
        return acc;
    }, {});
}

const COPY_REGEX = /^(.*)( Copy)(?:\((\d+)\))?$/;

/**
 * Returns the new name for variable that is cloned. The first one has "... Copy" appended onto it, with each
 * successive copy being given a number: "... Copy(1)", "... Copy(2)", etc.
 * @param name The name to copy.
 */
export function cloneName(name: string): string {
    if (COPY_REGEX.test(name))
        return name.replace(
            COPY_REGEX,
            (_, name, copyString, num) => `${name}${copyString}(${Number.parseInt(num ?? "0") + 1})`,
        );

    return `${name} Copy`;
}

export function getDefaultRateOfChange(dollarMethod: DollarMethod) {
    return dollarMethod === DollarMethod.CONSTANT ? 0 : calculateNominalDiscountRate(0, Defaults.INFLATION_RATE);
}

/**
 * Calculates the nominal discount rate from the given real and inflation rates.
 *
 * @param real The real discount rate.
 * @param inflation The inflation rate.
 */
export function calculateNominalDiscountRate(real: number, inflation: number): number {
    return (1 + real) * (1 + inflation) - 1;
}

/**
 * Calculates the real discount rate from the given nominal and inflation rates.
 *
 * @param nominal The nominal discount rate.
 * @param inflation The inflation rate.
 */
export function calculateRealDiscountRate(nominal: number, inflation: number): number {
    return (1 + nominal) / (1 + inflation) - 1;
}

export function closest<T>(array: readonly T[], extractor: (t: T) => number, value: number): T {
    return array.reduce((current, next) => {
        const nextValue = extractor(next);
        const currentValue = extractor(current);

        return Math.abs(nextValue - value) < Math.abs(currentValue - value) ? next : current;
    });
}

/**
 * Converts a decimal value to a percentage.
 *
 * @param decimal - The decimal value to be converted to a percentage.
 * @returns A percentage value.
 */
export function toPercentage(decimal: number | string) {
    return new Decimal(decimal).mul(100).toDecimalPlaces(2).toNumber();
}

/**
 * Converts a percentage to a decimal value.
 *
 * @param percentage - The percentage to be converted to a decimal.
 * @returns A decimal value.
 */
export function toDecimal(percentage: number | string) {
    return new Decimal(percentage).div(100).toNumber();
}

export const ajaxDefault = {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
    },
};

/**
 * Creates an array of a specified length, filled with a specified value.
 *
 * @param n - The number of elements in the array.
 * @param fill - The value to fill the array with.
 * @returns An array of length `n`, where each element is `fill`.
 */
export function makeArray<T>(n: number, fill: T): T[] {
    return Array.from({ length: n }, () => fill);
}

export function getResponse<T>(ajaxResponse: AjaxResponse<T>) {
    return ajaxResponse.response;
}

export function index<T>(i: number) {
    return (x: T[]) => x[i];
}

export function makeApiRequest<T>(url: string, body: object): Observable<T> {
    return ajax<T>({
        ...ajaxDefault,
        url: `/api/${url}`,
        body,
    }).pipe(map(getResponse));
}

/**
 * Finds the ID of the baseline alternative if one exists, otherwise returns undefined.
 * @param alternatives The list of alternatives to find the baseline ID from.
 */
export function findBaselineID(alternatives: Alternative[]): ID | undefined {
    return alternatives.find((alternative) => alternative.baseline)?.id;
}

/**
 * Creates a map of alternative ID's to the name of the corresponding alternative.
 * @param alternatives The list of alternative to create the name map for.
 */
export function createAlternativeNameMap(alternatives: Alternative[]): Map<ID, string> {
    return new Map(alternatives.map((x) => [x.id ?? 0, x.name]));
}

/**
 * Returns a map of tags to optionals
 * @param optionals
 */
export function groupOptionalByTag(optionals: Optional[]): Map<string, Optional> {
    return new Map<string, Optional>(optionals.map((optional) => [`${optional.altId} ${optional.tag}`, optional]));
}

export function fuelTypeToRate(rate: EscalationRateResponse, fuelType: FuelType) {
    return Match.value(fuelType).pipe(
        Match.when(FuelType.ELECTRICITY, () => rate.electricity),
        Match.when(FuelType.PROPANE, () => rate.propane),
        Match.when(FuelType.NATURAL_GAS, () => rate.naturalGas),
        Match.when(FuelType.COAL, () => rate.coal),
        Match.when(FuelType.DISTILLATE_OIL, () => rate.distillateFuelOil),
        Match.when(FuelType.RESIDUAL_OIL, () => rate.residualFuelOil),
        Match.orElse(() => null),
    );
}

export function calculateNominalPercentage(val: number, inflation: number, isDollarMethodCurrent: boolean) {
    if (isDollarMethodCurrent) {
        return +toPercentage(calculateNominalDiscountRate(val, inflation)).toFixed(2);
    }
    return +toPercentage(val).toFixed(2);
}

export function calculateRealDecimal(val: number, inflation: number, isDollarMethodCurrent: boolean) {
    if (isDollarMethodCurrent) {
        return calculateRealDiscountRate(toDecimal(val), inflation);
    }
    return toDecimal(val);
}

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export function omit(obj: { [x: string]: any }, keyToOmit: string) {
    const { [keyToOmit]: omitted, ...rest } = obj;
    return rest;
}

/**
 * Sums an array of numbers
 *
 * @param nums The numbers to sum
 */
export function sum(nums: number[]): number {
    return nums.reduce((a, b) => a + b, 0);
}

/**
 * Resizes an array to a specified length. If the array is shorter than the length, it is padded with zeros.
 * If the array is longer than the length, it is truncated to the length.
 *
 * @param array The array to resize.
 * @param length The length to resize the array to.
 */
export function resize(array: number[], length: number) {
    // If array is shorter than length, pad with zeros
    if (array.length < length) {
        return [...array, ...Array(length - array.length).fill(0)];
    }

    // If array is longer than length, truncate to length
    return array.slice(0, length);
}
