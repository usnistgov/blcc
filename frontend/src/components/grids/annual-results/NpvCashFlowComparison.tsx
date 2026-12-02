import { bind } from "@react-rxjs/core";
import DataGrid, { type Column } from "react-data-grid";
import { type Observable, switchMap } from "rxjs";
import { map } from "rxjs/operators";
import "react-data-grid/lib/styles.css";
import type { Required } from "@eldst/e3-sdk";
import type { Alternative } from "blcc-format/Format";
import { alternatives$ } from "model/Model";
import { ResultModel } from "model/ResultModel";
import { db } from "model/db";
import { type NpvCashflowComparisonRow, createNpvCashflowComparisonRow } from "util/ResultCalculations";
import { dollarFormatter } from "util/Util";

type SummaryRow = {
    key: string;
} & {
    [key: string]: number;
};

const requiredWithAlternative$: Observable<[Required, Alternative | undefined][]> = ResultModel.required$.pipe(
    switchMap(async (required) => {
        return await Promise.all(
            required.map(async (req) => {
                const alternative = await db.alternatives.get(req.altId);
                return [req, alternative] as [Required, Alternative | undefined];
            }),
        );
    }),
);

const [useColumns] = bind(
    alternatives$.pipe(
        map((values) => {
            const cols = values.map(
                (alternative) =>
                    ({
                        name: alternative?.name,
                        key: alternative?.id?.toString() ?? 0,
                        editable: false,
                        renderHeaderCell: ({ column }: { column: Column<NpvCashflowComparisonRow> }) => (
                            <p className={"text-right"}>{column.name}</p>
                        ),
                        renderCell: ({ row }: { row: { [x: string]: number | bigint } }) => (
                            <p className={"text-right"}>{dollarFormatter.format(row[alternative?.id ?? 0])}</p>
                        ),
                        headerCellClass: "bg-primary text-white",
                        cellClass: "text-ink",
                        renderSummaryCell: ({ row }: { row: SummaryRow }) => (
                            <p className={"text-right font-bold"}>
                                {alternative?.name ? dollarFormatter.format(row[alternative?.name]) : "N/A"}
                            </p>
                        ),
                    }) as Column<NpvCashflowComparisonRow>,
            );

            cols.unshift({
                name: "Year",
                key: "year",
                editable: false,
                locked: true,
                headerCellClass: "bg-primary text-white",
                cellClass: "text-ink",
                renderSummaryCell: () => <p className={"font-bold"}>Total</p>,
            } as Column<NpvCashflowComparisonRow>);

            return cols;
        }),
    ),
    [],
);

const [useRows] = bind(
    ResultModel.required$.pipe(
        map((required) =>
            required.length > 0 ? createNpvCashflowComparisonRow(required) : ([] as NpvCashflowComparisonRow[]),
        ),
    ),
);

const [useSummary] = bind(
    requiredWithAlternative$.pipe(
        map((values) =>
            values.reduce(
                (accumulator, [required, alternative]) => {
                    if (alternative?.name)
                        accumulator[alternative.name] = required.totalCostsDiscounted.reduce((a, b) => a + b, 0);

                    return accumulator;
                },
                { key: "totals" } as SummaryRow,
            ),
        ),
    ),
    { key: "totals" } as SummaryRow,
);

export default function NpvCashFlowComparison() {
    const rows = useRows();
    const dynamicHeight = `${Math.min(rows.length * 37 + 74, 334)}px`;

    return (
        <div className={"w-full overflow-hidden rounded shadow-lg"}>
            <DataGrid
                rows={rows}
                // @ts-ignore
                columns={useColumns()}
                rowHeight={37}
                style={{
                    height: dynamicHeight,
                    // @ts-ignore
                    "--rdg-color-scheme": "light",
                    "--rdg-background-color": "#b3b9bd",
                    "--rdg-color": "#000000",
                    "--rdg-row-hover-background-color": "#A9AEB1",
                }}
                rowClass={(_row: NpvCashflowComparisonRow, index: number) =>
                    index % 2 === 0 ? "bg-white" : "bg-base-lightest"
                }
                bottomSummaryRows={[useSummary()]}
                rowGetter={rows}
                rowsCount={rows.length}
            />
        </div>
    );
}
