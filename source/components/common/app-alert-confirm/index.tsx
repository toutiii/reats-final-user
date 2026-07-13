import React from "react";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from "@/components/ui/alert-dialog";
import { Button, ButtonSpinner, ButtonText } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";

type ConfirmAction = "primary" | "negative";

type AppAlertConfirmProps = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  action?: ConfirmAction;
  isLoading?: boolean;
};

export const AppAlertConfirm: React.FC<AppAlertConfirmProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  action = "primary",
  isLoading = false,
}) => {
  return (
    <AlertDialog isOpen={isOpen} onClose={onClose}>
      <AlertDialogBackdrop />
      <AlertDialogContent>
        <AlertDialogHeader>
          <Heading size="md" className="text-typography-950 font-semibold">
            {title}
          </Heading>
        </AlertDialogHeader>

        {description
? (
          <AlertDialogBody className="mt-3 mb-4">
            <Text size="sm" className="text-typography-600">
              {description}
            </Text>
          </AlertDialogBody>
        )
: null}

        <AlertDialogFooter>
          <Button
            variant="outline"
            action="secondary"
            className="rounded-full px-5"
            onPress={onClose}
            isDisabled={isLoading}
          >
            <ButtonText>{cancelLabel}</ButtonText>
          </Button>

          <Button
            action={action}
            className="rounded-full px-5"
            onPress={onConfirm}
            isDisabled={isLoading}
          >
            {isLoading
? <ButtonSpinner />
: <ButtonText>{confirmLabel}</ButtonText>}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AppAlertConfirm;
