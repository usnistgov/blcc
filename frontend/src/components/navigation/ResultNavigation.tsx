import type { Required, Measures } from "@eldst/e3-sdk";
import { mdiFormatListGroup, mdiFormatListText, mdiListBoxOutline, mdiTextBoxEditOutline } from "@mdi/js";
import { Subscribe } from "@react-rxjs/core";
import ShareOfEnergyUse from "components/graphs/alternative-results/ShareOfEnergyUse";
import ShareOfLcc from "components/graphs/alternative-results/ShareOfLcc";
import AlternativeCashFlowGraph from "components/graphs/annual-results/AlternativeCashFlowGraph";
import NpvCashFlowGraph from "components/graphs/annual-results/NpvCashFlowGraph";
import { Button } from "components/input/Button";
import { useActiveLink } from "hooks/UseActiveLink";
import { ResultModel } from "model/ResultModel";
import type { PropsWithChildren } from "react";
import { Outlet, useNavigate } from "react-router-dom";

function OffScreenWrapper({ children }: PropsWithChildren) {
    return (
        <div
            style={{
                position: "absolute",
                left: 0,
                top: "-100vh",
                width: 750,
            }}
        >
            {children}
        </div>
    );
}

function OffScreenElements({
    required,
    alternativeNames,
    measures,
    optionals,
    // biome-ignore lint/suspicious/noExplicitAny: <explanation>
}: { required: Required[]; alternativeNames: Map<number, string>; measures: Measures[]; optionals: Map<any, any> }) {
    const hasError = ResultModel.hasErrorNoDefault();

    if (hasError) {
        return <></>;
    }
    
    measures.sort((m1, m2) => m1.altId - m2.altId);

    return (
        <>
            <OffScreenWrapper>
                <NpvCashFlowGraph offscreen required={required} alternativeNames={alternativeNames} />
            </OffScreenWrapper>
            {measures.map((measure, i) => (
                <OffScreenWrapper key={`${measure.totalCosts}-${i}`}>
                    <AlternativeCashFlowGraph
                        offscreen
                        selection={measure.altId}
                        optionals={optionals}
                        discountedCashFlow={true}
                    />
                </OffScreenWrapper>
            ))}
            {measures.map((measure, i) => (
                <OffScreenWrapper key={`${measure.totalCosts}-${i}`}>
                    <ShareOfEnergyUse offscreen measure={measure} />
                </OffScreenWrapper>
            ))}
            {measures.map((measure, i) => (
                <OffScreenWrapper key={`${measure.totalCosts}-${i}`}>
                    <ShareOfLcc offscreen measure={measure} />
                </OffScreenWrapper>
            ))}
        </>
    );
}

export default function ResultNavigation() {
    const navigate = useNavigate();
    const measures = ResultModel.useMeasures();
    const optionals = ResultModel.useOptionalsByTag();
    const required = ResultModel.useRequired();
    const alternativeNames = ResultModel.useAlternativeNames();

    return (
        <>
            <Subscribe>
                <OffScreenElements
                    required={required}
                    alternativeNames={alternativeNames}
                    measures={measures}
                    optionals={optionals}
                />
            </Subscribe>
            <nav className="z-40 flex h-full w-60 flex-col gap-2 bg-primary p-2 text-base-lightest shadow-lg">
                <Button
                    className={useActiveLink("/results")}
                    icon={mdiFormatListText}
                    onClick={() => navigate("/results")}
                >
                    Summary
                </Button>
                <Button
                    className={useActiveLink("/results/annual")}
                    icon={mdiListBoxOutline}
                    onClick={() => navigate("/results/annual")}
                >
                    Annual Results
                </Button>
                <Button
                    className={useActiveLink("/results/alternative")}
                    icon={mdiFormatListGroup}
                    onClick={() => navigate("/results/alternative")}
                >
                    Alternative Results
                </Button>
                <Button
                    className={useActiveLink("/results/inputs")}
                    icon={mdiTextBoxEditOutline}
                    onClick={() => navigate("/results/inputs")}
                >
                    Inputs
                </Button>
            </nav>
            <Outlet />
        </>
    );
}
