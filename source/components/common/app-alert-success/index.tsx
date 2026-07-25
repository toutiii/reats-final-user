import React from "react";
import { View } from "react-native";
import { Check } from "lucide-react-native";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button, ButtonText } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";

type AppAlertSuccessProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  buttonLabel?: string;
};

export const AppAlertSuccess: React.FC<AppAlertSuccessProps> = ({
  isOpen,
  onClose,
  title,
  description,
  buttonLabel = "OK",
}) => {
  return (
    <AlertDialog isOpen={isOpen} onClose={onClose}>
      <AlertDialogBackdrop />
      <AlertDialogContent>
        <View className="items-center pt-2">
          <View className="w-16 h-16 rounded-full bg-green-500 items-center justify-center mb-4">
            <Check size={32} color="#FFFFFF" strokeWidth={3} />
          </View>

          <Heading size="md" className="text-typography-950 font-semibold text-center mb-2">
            {title}
          </Heading>

          {description
? (
            <Text size="sm" className="text-typography-600 text-center">
              {description}
            </Text>
          )
: null}
        </View>

        <AlertDialogFooter className="mt-6">
          <Button className="rounded-full flex-1" onPress={onClose}>
            <ButtonText>{buttonLabel}</ButtonText>
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AppAlertSuccess;
