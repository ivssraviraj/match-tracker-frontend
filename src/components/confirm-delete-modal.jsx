import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from '@nextui-org/react'
import { cloneElement, isValidElement, useState } from 'react'

export function ConfirmDeleteModal({ matchName, onConfirm, children }) {
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure()
  const [confirmation, setConfirmation] = useState('')

  const isValid = confirmation.trim().toLowerCase() === matchName.trim().toLowerCase()

  const handleDelete = () => {
    if (!isValid) return
    onConfirm()
    setConfirmation('')
    onClose()
  }

  const trigger = isValidElement(children)
    ? cloneElement(children, {
        onPress: onOpen,
        onClick: onOpen,
      })
    : (
      <Button color="danger" variant="flat" onPress={onOpen}>
        Delete Match
      </Button>
    )

  return (
    <>
      {trigger}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} placement="center">
        <ModalContent>
          <ModalHeader className="flex flex-col gap-1">Delete match safely</ModalHeader>
          <ModalBody>
            <p className="text-sm text-default-600">
              This is a safe delete step. Type <strong>{matchName}</strong> to confirm.
            </p>
            <Input
              label="Type full name"
              value={confirmation}
              onValueChange={setConfirmation}
              variant="bordered"
              autoFocus
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="flat" onPress={onClose}>
              Cancel
            </Button>
            <Button color="danger" onPress={handleDelete} isDisabled={!isValid}>
              Confirm delete
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  )
}
