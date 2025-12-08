import { mdiAlertOutline, mdiClose, mdiLoading } from "@mdi/js";
import Icon from "@mdi/react";
import { bind } from "@react-rxjs/core";
import { createSignal } from "@react-rxjs/utils";
import { Modal, Typography } from "antd";
import { Button, ButtonType } from "components/input/Button";

export enum State {
    Hidden,
    Generating,
    Error
}

export namespace PdfLoadingModel {
    export const [state, setState] = createSignal<State>();
    export const [useState] = bind(state, State.Hidden);
}

export default function PdfLoadingModal() {
    const state = PdfLoadingModel.useState();

    return (
        <Modal
            title={
                <div className="mt-4 flex justify-center">
                    {state === State.Generating && <Icon path={mdiLoading} size={4} className="animate-spin" />}
                    {state === State.Error && <Icon path={mdiAlertOutline} size={4} className="text-red-500" />}
                </div>
            }
            open={state === State.Generating || state === State.Error}
            onCancel={() => PdfLoadingModel.setState(State.Hidden)}
            closable={true}
            footer={null}
        >
            <div className="mt-10 flex justify-center">
                {state === State.Generating && <Typography.Title level={4}>Generating PDF...</Typography.Title>}
                {state === State.Error && (
                    <div className="flex flex-col justify-center text-center">
                        <Typography.Title level={4}>An error occurred while generating the PDF</Typography.Title>
                        <div className="text-lg">Please try again or contact support</div>
                        <div className="flex flex-row-reverse w-full pt-8">
                            <Button
                                type={ButtonType.ERROR}
                                onClick={() => PdfLoadingModel.setState(State.Hidden)}
                                icon={mdiClose}
                            >
                                Close
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </Modal>
    );
}
